import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { challengeSchema, exchangeSchema } from "./app-handoff";

/** Called by the browser page after sign-in: makes a sealed code for the app that asked. */
export const createAppHandoff = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => challengeSchema.parse(input))
  .handler(async ({ data, context }) => {
    const secret = process.env["LOVABLE_API_KEY"];
    if (!secret) return { code: null };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: found } = await supabaseAdmin.auth.admin.getUserById(context.userId);
    if (!found.user?.email) return { code: null };
    // Creates a token only; no email is sent.
    const { data: link, error } = await supabaseAdmin.auth.admin.generateLink({ type: "magiclink", email: found.user.email });
    if (error || !link.properties) return { code: null };
    const { sealHandoff } = await import("./app-handoff.server");
    return { code: await sealHandoff(link.properties.hashed_token, data.challenge, secret) };
  });

/** Called by the app: opens the code with the secret it kept. Public by design, the app has no session yet. */
export const exchangeAppHandoff = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => exchangeSchema.parse(input))
  .handler(async ({ data }) => {
    const secret = process.env["LOVABLE_API_KEY"];
    if (!secret) return { tokenHash: null };
    const { openHandoff } = await import("./app-handoff.server");
    return { tokenHash: await openHandoff(data.code, data.verifier, secret) };
  });
