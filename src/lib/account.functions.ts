import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Permanently deletes the signed-in visitor's own account, saved places and reviews.
 * The account comes only from the verified session, never from the request. Safe to repeat after a failure.
 */
export const deleteMyAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ ok: true } | { ok: false; reason: "admin" | "failed" }> => {
    const { data: admin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError) return { ok: false, reason: "failed" };
    // Losing the only administrator would leave reviews and applications unmanaged.
    if (admin) return { ok: false, reason: "admin" };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    for (const table of ["reviews", "user_places", "user_favourites"] as const) {
      const { error } = await supabaseAdmin.from(table).delete().eq("user_id", context.userId);
      if (error) return { ok: false, reason: "failed" };
    }
    // The profile and role rows go with the account.
    const { error } = await supabaseAdmin.auth.admin.deleteUser(context.userId);
    return error ? { ok: false, reason: "failed" } : { ok: true };
  });
