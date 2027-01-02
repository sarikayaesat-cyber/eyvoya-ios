import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { feedbackSchema, feedbackStatusSchema } from "./feedback";

export const submitFeedback = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => feedbackSchema.parse(input))
  .handler(async ({ data }) => {
    const request = getRequest();
    const secret = process.env['LOVABLE_API_KEY'];
    if (!secret) return { ok: false as const, reason: "failed" as const };
    // Retain no raw IP address. Cloudflare supplies cf-connecting-ip in production.
    const ip = request.headers.get("cf-connecting-ip") ?? "local-preview";
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`feedback:${ip}`));
    const hash = Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.rpc("submit_feedback", { p_id: data.id, p_category: data.category, p_message: data.message, p_language: data.language, p_hash: hash });
    if (error) return { ok: false as const, reason: error.message.includes("Too many") ? "rate" as const : "failed" as const };
    // Storage is complete before any future email notification. No sender domain is configured yet.
    return { ok: true as const };
  });

export const listFeedback = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: admin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || !admin) throw new Error("Forbidden");
    const { data, error } = await context.supabase.from("feedback_submissions")
      .select("id, category, message, language, status, created_at, updated_at").order("created_at", { ascending: false });
    if (error) throw new Error("Could not load feedback");
    return data;
  });

export const updateFeedbackStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => feedbackStatusSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: admin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || !admin) throw new Error("Forbidden");
    const { data: updated, error } = await context.supabase.from("feedback_submissions")
      .update({ status: data.status }).eq("id", data.id).select("id, status").single();
    if (error || !updated) throw new Error("Could not update status");
    return updated;
  });