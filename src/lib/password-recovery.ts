import { supabase } from "@/integrations/supabase/client";

export function isRecoveryHash(hash: string) {
  return new URLSearchParams(hash.replace(/^#/, "")).get("type") === "recovery";
}

export async function requestAdminPasswordReset(email: string, origin: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${origin}/reset-password`,
  });
  if (error) throw error;
}

export async function resetRecoveredPassword(password: string, confirmation: string, recovery: boolean) {
  if (!recovery) throw new Error("Open the password reset link from your email first.");
  if (password.length < 8) throw new Error("Use at least 8 characters for your new password.");
  if (password !== confirmation) throw new Error("The passwords do not match.");
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw new Error("This reset link has expired or is invalid. Please request a new one.");
  // Recovery sessions do not require the old password; the Auth service verifies the session.
  const { error: updateError } = await supabase.auth.updateUser({ password });
  if (updateError) throw updateError;
}