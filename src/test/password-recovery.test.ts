import { beforeEach, describe, expect, it, vi } from "vitest";
const auth = vi.hoisted(() => ({ resetPasswordForEmail: vi.fn(), getUser: vi.fn(), updateUser: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth } }));
import { isRecoveryHash, requestAdminPasswordReset, resetRecoveredPassword } from "@/lib/password-recovery";

beforeEach(() => {
  vi.clearAllMocks();
  auth.resetPasswordForEmail.mockResolvedValue({ error: null });
  auth.getUser.mockResolvedValue({ data: { user: { id: "verified-user" } }, error: null });
  auth.updateUser.mockResolvedValue({ error: null });
});
describe("Password recovery", () => {
  it("returns email links to the public reset page on the current origin", async () => {
    await requestAdminPasswordReset(" owner@example.com ", "https://EYVOYA.example");
    expect(auth.resetPasswordForEmail).toHaveBeenCalledWith("owner@example.com", { redirectTo: "https://EYVOYA.example/reset-password" });
  });
  it("distinguishes recovery links from ordinary sign-in links", () => {
    expect(isRecoveryHash("#type=recovery&access_token=test")).toBe(true);
    expect(isRecoveryHash("#type=signup")).toBe(false);
    expect(isRecoveryHash("")).toBe(false);
  });
  it("rejects a password update without a recovery flow", async () => {
    await expect(resetRecoveredPassword("new-password", "new-password", false)).rejects.toThrow();
    expect(auth.updateUser).not.toHaveBeenCalled();
  });
  it("rejects expired or unauthenticated recovery sessions", async () => {
    auth.getUser.mockResolvedValue({ data: { user: null }, error: null });
    await expect(resetRecoveredPassword("new-password", "new-password", true)).rejects.toThrow();
    expect(auth.updateUser).not.toHaveBeenCalled();
  });
  it("requires matching passwords", async () => {
    await expect(resetRecoveredPassword("new-password", "different-password", true)).rejects.toThrow();
    expect(auth.updateUser).not.toHaveBeenCalled();
  });
  it("updates the verified recovery session without requesting the old password", async () => {
    await resetRecoveredPassword("new-password", "new-password", true);
    expect(auth.updateUser).toHaveBeenCalledWith({ password: "new-password" });
  });
});