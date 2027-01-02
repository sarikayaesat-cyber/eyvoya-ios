import { createFileRoute } from "@tanstack/react-router";
import { requireUser } from "@/server/require-user";
import { MAX_TTS_CHARS, requestSpeech } from "@/server/ai-audio";

export const Route = createFileRoute("/api/tts")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        const denied = await requireUser(request);
        if (denied) return denied;
        const body = (await request.json().catch(() => null)) as { text?: unknown } | null;
        const text = typeof body?.text === "string" ? body.text.trim() : "";
        if (!text || text.length > MAX_TTS_CHARS) {
          return Response.json({ error: "Text must be 1 to 3000 characters." }, { status: 400 });
        }
        const upstream = await requestSpeech(text);
        return new Response(upstream.body, {
          status: upstream.status,
          headers: {
            "Content-Type": upstream.headers.get("Content-Type") ?? "text/event-stream",
            "Cache-Control": "no-cache",
          },
        });
      },
    },
  },
});
