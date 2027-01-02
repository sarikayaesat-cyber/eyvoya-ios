import process from "node:process";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { makeStatusCode } from "@/lib/review-code";
import { VOICE_REVIEW_CONFIRMATION } from "@/lib/approval";
import { TEAM_KNOWLEDGE } from "@/lib/team";
import { isAppOrigin } from "@/lib/ios-app";

import {
  connectLive,
  streamResponse,
  type LiveCommand,
  type LiveEvent,
  type LiveModel,
  type ResponsesInputItem,
  type ResponsesResponse,
} from "@lovable.dev/ai-gateway";

export type LiveConfig = {
  key: string;
  liveModel: LiveModel;
  backendModel: typeof liveSettings.backendModel;
  openingInstructions?: string;
};

// Fill the literal model slugs from co-loaded knowledge before typechecking.
const liveSettings = { liveModel: "openai/gpt-live-1", backendModel: "openai/gpt-6-astra" } as const;

export type LiveSocket = {
  readonly readyState: number;
  send(data: string): void;
  close(code?: number, reason?: string): void;
  onMessage(handler: (data: unknown) => void): void;
  onClose(handler: () => void): void;
  onError(handler: () => void): void;
};

export type LiveExecutionContext = { waitUntil(task: Promise<unknown>): void };

type WorkerSocket = WebSocket & { accept(): void };
declare const WebSocketPair: { new (): { 0: WorkerSocket; 1: WorkerSocket } };
type Transcript = {
  role: "user" | "assistant";
  text: string;
  start_ms: number;
  end_ms: number;
  listeningSound: boolean;
};
type ProviderEvent = LiveEvent<LiveConfig["liveModel"]>;
type DelegationEvent = Extract<ProviderEvent, { type: "session.delegation.created" }>;
type VoiceSession = Awaited<ReturnType<typeof connectLive>>;

export function getLiveConfig(): LiveConfig {
  const config: LiveConfig = {
    ...liveSettings,
    key: process.env["LOVABLE_API_KEY"] ?? "",
  };
  if ([config.key, config.liveModel, config.backendModel].some((value) => !value)) {
    throw new Error("Missing Live relay configuration");
  }
  return config;
}

export function validateLiveUpgrade(request: Request, options: { allowMissingOrigin?: boolean } = {}): Response | null {
  const origin = request.headers.get("origin");
  if (origin === null ? !options.allowMissingOrigin : origin !== new URL(request.url).origin && !isAppOrigin(origin)) {
    return new Response("Voice connection origin rejected", { status: 403 });
  }
  if (request.method !== "GET" || request.headers.get("upgrade")?.toLowerCase() !== "websocket") {
    return new Response("WebSocket required", { status: 426 });
  }
  return null;
}

function workerSocket(socket: WorkerSocket): LiveSocket {
  return {
    get readyState() {
      return socket.readyState;
    },
    send: (data) => socket.send(data),
    close: (code, reason) => socket.close(code, reason),
    onMessage: (handler) => socket.addEventListener("message", (event) => handler(event.data)),
    onClose: (handler) => socket.addEventListener("close", handler),
    onError: (handler) => socket.addEventListener("error", handler),
  };
}

/** AI conversation hard limit (5 minutes) and spoken warning time (4:30). */
export const LIVE_LIMIT_MS = 5 * 60_000;
export const LIVE_WARNING_MS = 4.5 * 60_000;

/** Guest conversations allowed per visitor network address in 24 hours; signed-in users are not counted. */
export const GUEST_DAILY_LIMIT = 10;
export const GUEST_LIMIT_MESSAGE =
  "You have reached today's limit for AI conversations without an account. Sign in to keep talking, or try again tomorrow. Press to Speak search is always free.";

/**
 * Anyone may start a live session. Signed-in users (?access_token=, since WebSockets cannot set headers) pass directly;
 * guests are counted per hashed network address so anonymous use cannot drain paid credits. Fails closed.
 */
export async function liveAccess(request: Request): Promise<"ok" | "limit"> {
  const { verifyAccessToken } = await import("@/server/require-user");
  if (await verifyAccessToken(new URL(request.url).searchParams.get("access_token"))) return "ok";
  try {
    const secret = process.env["LOVABLE_API_KEY"];
    if (!secret) return "limit";
    // Retain no raw IP address. Cloudflare supplies cf-connecting-ip in production.
    const ip = request.headers.get("cf-connecting-ip") ?? "local-preview";
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`live:${ip}`));
    const hash = Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.rpc("claim_guest_live_session", { p_hash: hash, p_max: ip === "local-preview" ? 60 : GUEST_DAILY_LIMIT });
    return !error && data === true ? "ok" : "limit";
  } catch {
    return "limit";
  }
}

export async function handleLiveRequest(request: Request): Promise<Response> {
  const waitUntil = (request as Request & Partial<LiveExecutionContext>).waitUntil;
  if (!waitUntil) return new Response("Live runtime unavailable", { status: 503 });
  const config = getLiveConfig();
  const rejected = validateLiveUpgrade(request);
  if (rejected) return rejected;
  const access = await liveAccess(request);
  const pair = new WebSocketPair();
  pair[1].accept();
  if (access === "limit") {
    // Accept, explain and close, so the visitor hears why instead of a silent connection failure.
    pair[1].send(JSON.stringify({ type: "app.error", error: { message: GUEST_LIMIT_MESSAGE } }));
    pair[1].close(1008, "Guest limit reached");
    const limited: ResponseInit & { webSocket: WebSocket } = { status: 101, webSocket: pair[0] };
    return new Response(null, limited);
  }
  bindLiveConnection(workerSocket(pair[1]), config, { waitUntil }, languageFromUrl(request.url));
  const response: ResponseInit & { webSocket: WebSocket } = { status: 101, webSocket: pair[0] };
  return new Response(null, response);
}

const LANGUAGE_NAMES: Record<string, string> = { en: "English", tr: "Turkish", ar: "Arabic", fr: "French", de: "German", es: "Spanish", it: "Italian", zh: "Mandarin Chinese", hi: "Hindi", el: "Greek" };
const WARNINGS: Record<string, string> = {
  en: "About 30 seconds left in this conversation.", tr: "Bu sohbette yaklaşık 30 saniye kaldı.", ar: "بقي حوالي 30 ثانية في هذه المحادثة.",
  fr: "Il reste environ 30 secondes dans cette conversation.", de: "Noch etwa 30 Sekunden in diesem Gespräch.", es: "Quedan unos 30 segundos en esta conversación.",
  it: "Restano circa 30 secondi in questa conversazione.", zh: "本次对话还剩大约 30 秒。", hi: "इस बातचीत में लगभग 30 सेकंड बचे हैं।", el: "Απομένουν περίπου 30 δευτερόλεπτα σε αυτή τη συνομιλία.",
};
/** Reads the app language (?lang=xx) from the connection URL; unknown values fall back to English. */
export function languageFromUrl(url: string | undefined): string {
  try {
    const l = new URL(url ?? "", "http://x").searchParams.get("lang") ?? "en";
    return l in LANGUAGE_NAMES ? l : "en";
  } catch {
    return "en";
  }
}
const languageInstructions = (lang: string) =>
  `\nLanguage: start speaking ${LANGUAGE_NAMES[lang]}. If the user asks to speak another language, switch to it. Never translate restaurant names, addresses, or customer review wording; say them as written, and mention when a review is in another language.`;

const conversationInstructions = `You are EYVOYA, a warm, friendly voice assistant for blind and visually impaired people across Australia. Slogan: Discover the World Through Sound.
Speak natural, clear language in short replies of one to three sentences. Never read out lists longer than three items without asking first.
Help people discover restaurants and cafes, hear details and approved customer reviews, and leave their own reviews by voice.
Ask a short clarifying question when the request is vague, such as preferred food, area, budget, or a quiet versus lively place.
Remember what the user already told you; do not ask again.
Honesty policy: never invent restaurant names, ratings, reviews, hours, phone numbers, or atmosphere. Only state facts returned by the backend. If information is not available, say so plainly. Never claim to have visited or liked a place; base recommendations on customer reviews and listed details, and say why.
${TEAM_KNOWLEDGE}
Team questions: answer directly from the verified team facts; no database delegation is needed. These facts are an authorized exception to restaurant-only backend facts.
General questions: answer briefly and kindly, then offer to help with food or places.
Backchannel policy: Use few listening sounds.
Interruption policy: Stop speaking immediately and listen when the user interrupts.
Delegation policy:
Backend tools: Look up the EYVOYA restaurant list, details, opening hours, phone numbers, approved reviews, recommendations, and submit reviews.
Delegate to the backend when: The user asks about restaurants, cafes, food, drinks, coffee, desserts, locations, hours, phone numbers, reviews, recommendations, or wants to submit a review they have confirmed.
Reviews: when the user wants to leave a review, ask which restaurant, ask them to describe their experience, ask for a rating from 1 to 5 stars and optionally a first name. Read the full review back and ask "Would you like me to submit this review?" Delegate the submission only after a clear yes.
Do not delegate to the backend when: Greeting, small talk, clarifying, or repeating a still-current answer. Wait for the backend result before presenting its answer.`;

type ToolNote = { tool: string; detail?: string };

function publicDb() {
  const url = process.env["SUPABASE_URL"] || "https://ftimgczjsiprlldfekuc.supabase.co";
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"] || "sb_publishable_OV8hZzMu8IOqaR21aVZX0Q_L7m6IgIA";
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

async function listRestaurants() {
  const { data, error } = await publicDb().from("restaurants").select("*, reviews(rating, body, author_name, created_at)").order("name").limit(100);
  if (error) throw error;
  return (data ?? []).map((r) => {
    const reviews = r.reviews ?? [];
    const avg = reviews.length ? Math.round((reviews.reduce((s, v) => s + v.rating, 0) / reviews.length) * 10) / 10 : null;
    return {
      restaurant_id: r.id, name: r.name, cuisine: r.cuisine, address: r.address, city: r.city,
      description: r.description, food: r.food_categories, drinks: r.drinks, desserts: r.desserts,
      opening_hours: r.hours || "not listed", phone: r.phone || "not listed", price_level_1_to_4: r.price_level,
      accessibility_notes: r.accessibility_notes, average_rating: avg, approved_review_count: reviews.length,
    };
  });
}

async function getReviews(id: string) {
  const { data, error } = await publicDb().from("reviews").select("rating, body, author_name, created_at").eq("restaurant_id", id).order("created_at", { ascending: false }).limit(20);
  if (error) throw error;
  return { restaurant_id: id, approved_reviews: data ?? [] };
}


async function submitReview(args: Record<string, unknown>) {
  const rating = Number(args["rating"]);
  const body = String(args["review_text"] ?? "").trim().slice(0, 2000);
  const name = String(args["author_name"] ?? "").trim().slice(0, 60) || "Guest";
  const id = String(args["restaurant_id"] ?? "");
  if (args["user_confirmed"] !== true) return { submitted: false, reason: "The user has not confirmed yet. Read the review back and ask for confirmation." };
  if (!Number.isInteger(rating) || rating < 1 || rating > 5 || !body) return { submitted: false, reason: "A rating from 1 to 5 and review text are required." };
  const status_code = makeStatusCode();
  const { error } = await publicDb().from("reviews").insert({ restaurant_id: id, rating, body, author_name: name, user_id: null, status_code, review_kind: "voice" });
  if (error) return { submitted: false, reason: "The review could not be saved: " + error.message };
  return { submitted: true, review_code: status_code, message: VOICE_REVIEW_CONFIRMATION };
}

async function runTool(name: string, args: Record<string, unknown>) {
  if (name === "list_restaurants") return { restaurants: await listRestaurants() };
  if (name === "get_reviews") return getReviews(String(args["restaurant_id"] ?? ""));
  if (name === "submit_review") return submitReview(args);
  if (name === "check_review_status") {
    const { data } = await publicDb().rpc("review_status", { _code: String(args["review_code"] ?? "") });
    return data?.[0] ?? { status: "not found" };
  }
  throw new Error("Unsupported backend tool");
}

const backendTools = [
  { type: "function" as const, name: "list_restaurants", description: "Return every restaurant and cafe in the EYVOYA list with details, hours, phone, menu, average rating and approved review counts.", parameters: { type: "object", properties: {}, required: [], additionalProperties: false }, strict: true },
  { type: "function" as const, name: "get_reviews", description: "Return approved customer reviews for one restaurant.", parameters: { type: "object", properties: { restaurant_id: { type: "string" } }, required: ["restaurant_id"], additionalProperties: false }, strict: true },
  { type: "function" as const, name: "submit_review", description: "Submit a guest review. Only call after the user explicitly confirmed the read-back review.", parameters: { type: "object", properties: { restaurant_id: { type: "string" }, rating: { type: "integer", minimum: 1, maximum: 5 }, review_text: { type: "string" }, author_name: { type: "string" }, user_confirmed: { type: "boolean" } }, required: ["restaurant_id", "rating", "review_text", "author_name", "user_confirmed"], additionalProperties: false }, strict: true },
  { type: "function" as const, name: "check_review_status", description: "Look up a submitted review by its code, like EW-1A2B3C.", parameters: { type: "object", properties: { review_code: { type: "string" } }, required: ["review_code"], additionalProperties: false }, strict: true },
];

function isListeningSound(text: string) {
  const normalized = text.toLowerCase().replace(/[\s\p{Pd}]/gu, "");
  return /^(?:m+hm+|uhhuh)[.,!]*$/.test(normalized);
}

async function answerQuestion(
  messages: ResponsesInputItem[],
  config: LiveConfig,
  correlation: { runID: string; sessionID: string; delegationID: string },
  signal: AbortSignal,
  consumeInput: () => void,
  onPlan: (plan: ToolNote) => void,
) {
  for (let step = 0; step < 50; step++) {
    signal.throwIfAborted();
    consumeInput();
    const stream = await streamResponse(
      {
        model: config.backendModel,
        input: messages,
        instructions:
          "You are the data backend for EYVOYA, a voice assistant for blind users across Australia. Transcripts may be incomplete; use the latest correction. " +
          "Use tools to get real data; never invent names, ratings, reviews, hours or atmosphere. If a detail is missing, say it is not listed. " +
          TEAM_KNOWLEDGE + " " +
          "For recommendations, pick from the list based on ratings, review content, menu and the user's preferences, and explain why in one sentence. " +
          `Write a short spoken answer (max 90 words) in ${LANGUAGE_NAMES[(config as { language?: string }).language ?? "en"] ?? "English"} unless the user switched language, no markdown, no IDs.` + " Only call submit_review with user_confirmed true when the user clearly said yes to the read-back review. " +
          "After a successful submission, say exactly the tool's message.",
        ...(!["openai/chat-latest"].includes(config.backendModel)
          ? {
              reasoning: { effort: "medium", summary: "auto" },
              include: ["reasoning.encrypted_content"],
            }
          : {}),
        tools: backendTools,
      },
      {
        apiKey: config.key,
        signal,
        maxRetries: 0,
        runId: correlation.runID,
        metadata: { live_session_id: correlation.sessionID, delegation_id: correlation.delegationID },
      },
    );
    let completed: ResponsesResponse | undefined;
    let incomplete = false;
    // Drain through HTTP EOF so successful work is not recorded as cancelled by the Gateway.
    for await (const event of stream) {
      if (event.type === "response.completed") completed = event.response;
      if (event.type === "response.incomplete") incomplete = true;
    }
    signal.throwIfAborted();
    if (incomplete || !completed || completed.status !== "completed")
      throw new Error("The backend response did not complete");
    for (const item of completed.output) {
      if (item.type !== "message" && item.type !== "reasoning" && item.type !== "function_call")
        throw new Error("Unsupported backend output; adapt native history for the selected tools");
      messages.push(item);
    }
    const calls = completed.output.filter((item) => item.type === "function_call");
    if (!calls.length) {
      const answer = completed.output
        .flatMap((item) =>
          item.type === "message"
            ? item.content.flatMap((part) => (part.type === "output_text" ? [part.text] : []))
            : [],
        )
        .join("\n");
      if (!answer.trim()) throw new Error("The backend response had no answer");
      return answer;
    }
    for (const call of calls) {
      signal.throwIfAborted();
      const result = await runTool(call.name, JSON.parse(call.arguments || "{}") as Record<string, unknown>);
      onPlan({ tool: call.name });
      messages.push({ type: "function_call_output", call_id: call.call_id, output: JSON.stringify(result) });
    }
  }
  throw new Error("The backend task exceeded its step limit");
}

function* commentaryChunks(content: string) {
  const encoder = new TextEncoder();
  let chunk = "";
  let bytes = 0;
  for (const [word] of content.matchAll(/\S+\s*|\s+/gu)) {
    // Chunks stay well inside the provider's per-append size limit.
    if (chunk && bytes + encoder.encode(word).length > 480) {
      yield chunk;
      chunk = "";
      bytes = 0;
    }
    for (const character of word) {
      const size = encoder.encode(character).length;
      if (bytes + size > 480) {
        yield chunk;
        chunk = "";
        bytes = 0;
      }
      chunk += character;
      bytes += size;
    }
  }
  if (chunk) yield chunk;
}

export function bindLiveConnection(
  browser: LiveSocket,
  configuration: LiveConfig,
  execution: LiveExecutionContext,
  language = "en",
): void {
  const config = { ...configuration, language };
  const runID = crypto.randomUUID();
  const setupAbort = new AbortController();
  let gateway: VoiceSession | undefined;
  let sessionID: string | undefined;
  let starting = false;
  let closing = false;
  let finished = false;
  let revision = 0;
  let task: AbortController | undefined;
  const pendingDelegations: Array<{
    event: DelegationEvent;
    plan?: ToolNote;
  }> = [];
  let completedDelegation: (typeof pendingDelegations)[number] | undefined;
  const backendMessages: ResponsesInputItem[] = [];
  let transcriptCursor = 0;
  let restartTimer: ReturnType<typeof setTimeout> | undefined;
  let browserReady = false;
  let greetingRequested = false;
  let greetingCommand: { id: string; type: "instructions" | "commentary" } | undefined;
  let greetingTimer: ReturnType<typeof setTimeout> | undefined;
  // Server-enforced call limit: warning, then hard end. The browser cannot extend it.
  let warnTimer: ReturnType<typeof setTimeout> | undefined;
  let limitTimer: ReturnType<typeof setTimeout> | undefined;
  function startCallLimit() {
    if (limitTimer) return;
    warnTimer = setTimeout(() => {
      if (closing) return;
      emit({ type: "app.time_warning", seconds_left: (LIVE_LIMIT_MS - LIVE_WARNING_MS) / 1000 });
      sendGateway({
        type: "session.commentary.append",
        event_id: crypto.randomUUID(),
        delegation_id: null,
        content: `Say now, briefly: ${WARNINGS[language] ?? WARNINGS["en"]}`,
      });
    }, LIVE_WARNING_MS);
    limitTimer = setTimeout(() => {
      emit({ type: "app.time_limit" });
      stop();
    }, LIVE_LIMIT_MS);
  }
  function clearCallLimit() {
    clearTimeout(warnTimer);
    clearTimeout(limitTimer);
  }
  const startTimer = setTimeout(() => {
    emit({ type: "app.error", error: { message: "Voice startup message timed out" } });
    stop();
  }, 5000);
  const transcripts: Transcript[] = [];
  const delegations = new Set<string>();

  function emit(event: object) {
    if (browser.readyState !== 1) return;
    try {
      browser.send(JSON.stringify(event));
    } catch {
      stop();
    }
  }

  function close(socket?: LiveSocket) {
    if (!socket || socket.readyState === 3) return;
    try {
      socket.close(1000, "Call ended");
    } catch {
      return;
    }
  }

  function clearGreeting() {
    clearTimeout(greetingTimer);
    greetingCommand = undefined;
  }

  function requestGreeting() {
    const content = (
      config.openingInstructions ??
      "Say: Welcome to EYVOYA. How can I help you today? Then listen."
    ).trim();
    if (!content || !browserReady || !sessionID || greetingRequested || closing) return;
    greetingRequested = true;
    if (new TextEncoder().encode(content).length > 480) {
      emit({ type: "app.greeting.error", error: { message: "The opening instructions are too long" } });
      return;
    }
    greetingCommand = { id: crypto.randomUUID(), type: "instructions" };
    greetingTimer = setTimeout(() => {
      clearGreeting();
      emit({ type: "app.greeting.error", error: { message: "The opening could not be confirmed" } });
    }, 10_000);
    sendGateway({
      type: "session.instructions.append",
      event_id: greetingCommand.id,
      delegation_id: null,
      content,
    });
  }

  function discardPendingWork() {
    pendingDelegations.length = 0;
    completedDelegation = undefined;
    clearTimeout(restartTimer);
    task?.abort();
  }

  function finish() {
    if (finished) return;
    finished = closing = true;
    clearCallLimit();
    clearTimeout(startTimer);
    clearTimeout(restartTimer);
    clearGreeting();
    discardPendingWork();
    setupAbort.abort();
    if (gateway) execution.waitUntil(gateway.close());
    close(browser);
  }

  function stop() {
    if (closing) return;
    closing = true;
    clearCallLimit();
    discardPendingWork();
    clearTimeout(startTimer);
    clearGreeting();
    if (gateway) execution.waitUntil(gateway.close());
    else finish();
  }

  function sendGateway(event: LiveCommand<LiveConfig["liveModel"]>) {
    if (!gateway || closing) return;
    execution.waitUntil(
      gateway.send(event).catch(() => {
        emit({ type: "app.error", error: { message: "Voice command could not be sent" } });
        stop();
      }),
    );
  }

  function scheduleDelegation() {
    clearTimeout(restartTimer);
    if (closing || task || pendingDelegations.length === 0) return;
    restartTimer = setTimeout(() => void runDelegation(), 300);
  }

  function deliverResult(delegationID: string, answer: string, plan?: ToolNote) {
    if (closing) return;
    if (!gateway) return stop();
    try {
      for (const content of commentaryChunks(answer)) {
        sendGateway({
          type: "session.commentary.append",
          event_id: crypto.randomUUID(),
          delegation_id: delegationID,
          content,
        });
      }
      if (plan) emit({ type: "app.tool.result", delegation_id: delegationID, plan });
      completedDelegation = pendingDelegations.shift();
    } catch {
      stop();
    }
  }

  async function runDelegation() {
    const pending = pendingDelegations[0];
    const event = pending?.event;
    const id = event?.delegation?.id;
    if (!pending || !event || !id || !sessionID || closing || task) return;
    if (!transcripts.some(({ role, text }) => role === "user" && text.trim())) return;
    const controller = new AbortController();
    task = controller;
    let taskRevision = revision;
    try {
      const answer = await answerQuestion(
        backendMessages,
        config,
        { runID, sessionID, delegationID: id },
        controller.signal,
        () => {
          const updates = transcripts.slice(transcriptCursor);
          if (updates.some(({ role, listeningSound }) => role === "user" && !listeningSound)) delete pending.plan;
          backendMessages.push(...updates.map(({ role, text }) => ({ role, content: text })));
          transcriptCursor = transcripts.length;
          taskRevision = revision;
        },
        (plan) => {
          pending.plan = plan;
        },
      );
      if (closing || controller.signal.aborted) return;
      if (taskRevision !== revision) return;
      deliverResult(id, answer.trim(), pending.plan);
    } catch {
      if (closing || controller.signal.aborted) return;
      backendMessages.push({
        role: "assistant",
        content:
          "The backend attempt failed. Completed tool results remain valid; verify uncertain external actions before any retry.",
      });
      if (taskRevision !== revision) return;
      deliverResult(id, "The backend could not finish the answer. Ask whether the user wants to try again.");
    } finally {
      if (task === controller) task = undefined;
      scheduleDelegation();
    }
  }

  function queueDelegation(event: DelegationEvent) {
    pendingDelegations.push({ event });
    emit({ type: "app.delegation.pending", delegation_id: event.delegation?.id });
    scheduleDelegation();
  }

  function receiveGateway(event: ProviderEvent) {
    try {
      if (browser.readyState === 1) browser.send(JSON.stringify(event));
      if (event.type === "session.closed") return finish();
      if (event.type === "gateway.session.closing" || event.type === "gateway.error") {
        return stop();
      }
      if (closing) return;
      if (event.type === "gateway.session.created") {
        sessionID = event.session?.id;
        startCallLimit();
        requestGreeting();
      }
      if (
        greetingCommand &&
        event.type === `session.${greetingCommand.type}.appended` &&
        "client_event_id" in event &&
        event.client_event_id === greetingCommand.id
      ) {
        if (greetingCommand.type === "instructions") {
          greetingCommand = { id: crypto.randomUUID(), type: "commentary" };
          sendGateway({
            type: "session.commentary.append",
            event_id: greetingCommand.id,
            delegation_id: null,
            content: "Begin the conversation now, following the instructions provided.",
          });
        } else {
          clearGreeting();
          emit({ type: "app.greeting.accepted" });
        }
      } else if (greetingCommand && event.type === "error" && event.error?.client_event_id === greetingCommand.id) {
        clearGreeting();
        emit({ type: "app.greeting.error", error: { message: event.error.message ?? "The opening was rejected" } });
      }
      if (event.type === "session.input_transcript.delta" || event.type === "session.output_transcript.delta") {
        const role = event.type === "session.input_transcript.delta" ? "user" : "assistant";
        if (!event.delta?.trim()) return;
        const listeningSound = role === "user" && Boolean(task) && isListeningSound(event.delta);
        transcripts.push({
          role,
          text: event.delta,
          start_ms: event.start_ms ?? 0,
          end_ms: event.end_ms ?? 0,
          listeningSound,
        });
        if (listeningSound) return;
        if (role === "user") {
          revision++;
          const offset = completedDelegation?.event.offset_ms;
          // Live has no transcript watermark; completed handoffs can receive late context.
          if (
            pendingDelegations.length === 0 &&
            completedDelegation &&
            typeof offset === "number" &&
            Number.isFinite(offset) &&
            offset >= 0 &&
            typeof event.start_ms === "number" &&
            Number.isFinite(event.start_ms) &&
            event.start_ms >= 0 &&
            event.start_ms <= offset
          ) {
            pendingDelegations.push(completedDelegation);
            completedDelegation = undefined;
          }
          if (pendingDelegations.length) {
            emit({ type: "app.delegation.pending", delegation_id: pendingDelegations[0]?.event.delegation?.id });
          }
        }
        scheduleDelegation();
      } else if (event.type === "session.delegation.created") {
        const id = event.delegation?.id;
        if (id && event.delegation?.target === "client" && !delegations.has(id)) {
          delegations.add(id);
          queueDelegation(event);
        }
      }
    } catch {
      emit({ type: "app.error", error: { message: "Invalid voice event or lost connection" } });
      stop();
    }
  }

  async function startSession(sdp: string) {
    if (closing || browser.readyState !== 1) return;
    clearTimeout(startTimer);
    const accepted = await connectLive(
      {
        type: "session.start",
        session: {
          model: config.liveModel,
          instructions: conversationInstructions + languageInstructions(language),
          audio: { output: { voice: "marin" } },
          delegation: { type: "client" },
        },
        transport: { type: "webrtc", sdp },
      },
      { apiKey: config.key, signal: setupAbort.signal, runId: runID },
    );
    if (closing || browser.readyState !== 1) {
      execution.waitUntil(accepted.close());
      return;
    }
    gateway = accepted;
    execution.waitUntil(
      (async () => {
        try {
          for await (const event of accepted) receiveGateway(event);
        } catch {
          if (!closing) emit({ type: "app.error", error: { message: "Voice gateway connection failed" } });
        } finally {
          finish();
        }
      })(),
    );
  }

  browser.onMessage((data) => {
    try {
      if (typeof data !== "string" || data.length > 64 * 1024) throw new Error("Invalid client message");
      const event = JSON.parse(data);
      if (event.type === "session.close") return stop();
      if (closing) return;
      if (!gateway) {
        if (starting || event.type !== "app.start" || typeof event.sdp !== "string" || !event.sdp.trim()) {
          throw new Error("Voice startup message required");
        }
        starting = true;
        execution.waitUntil(
          startSession(event.sdp).catch((error) => {
            if (!closing)
              emit({
                type: "app.error",
                error: { message: error instanceof Error ? error.message : "Voice startup failed" },
              });
            stop();
          }),
        );
        return;
      }
      if (event.type === "app.ready") {
        browserReady = true;
        requestGreeting();
        return;
      }
      if (event.type !== "gateway.heartbeat") {
        throw new Error("Unsupported client event");
      }
      sendGateway({ type: "gateway.heartbeat" });
    } catch {
      emit({ type: "app.error", error: { message: "Voice connection could not be started or continued" } });
      stop();
    }
  });
  browser.onClose(stop);
  browser.onError(stop);
}
