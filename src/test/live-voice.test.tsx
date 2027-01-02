import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useLiveVoice } from "@/hooks/use-live-voice";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  user: null as { id: string } | null,
  getUserMedia: vi.fn(),
  announced: null as { access_token: string } | null,
}));

vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mocks.user }), currentSession: () => mocks.announced }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { getSession: mocks.getSession } },
}));

function mountCall() {
  const hook = renderHook(() => useLiveVoice());
  act(() => { hook.result.current.audioRef.current = document.createElement("audio"); });
  return hook;
}

beforeEach(() => {
  mocks.user = { id: "signed-in-user" };
  mocks.announced = null;
  mocks.getSession.mockReset().mockResolvedValue({ data: { session: { access_token: "test-token" } } });
  mocks.getUserMedia.mockReset().mockRejectedValue(new DOMException("Permission denied", "NotAllowedError"));
  Object.defineProperty(navigator, "mediaDevices", {
    configurable: true,
    value: { getUserMedia: mocks.getUserMedia },
  });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("AI conversation start", () => {
  it("requests the microphone for a signed-in user without a sign-in warning", async () => {
    const { result } = mountCall();
    await act(async () => { await result.current.start(); });
    await waitFor(() => expect(result.current.status).toBe("closed"));
    expect(mocks.getUserMedia).toHaveBeenCalledTimes(1);
    expect(result.current.error).not.toContain("sign in");
  });

  it("reports microphone permission denial without opening a paid connection", async () => {
    const socket = vi.fn();
    vi.stubGlobal("WebSocket", socket);
    const { result } = mountCall();
    await act(async () => { await result.current.start(); });
    await waitFor(() => expect(result.current.status).toBe("closed"));
    expect(mocks.getUserMedia).toHaveBeenCalledTimes(1);
    expect(socket).not.toHaveBeenCalled();
  });

  it("starts with the session the app announced at sign-in when stored session lookup returns none", async () => {
    mocks.getSession.mockResolvedValue({ data: { session: null } });
    mocks.announced = { access_token: "announced-token" };
    const { result } = mountCall();
    await act(async () => { await result.current.start(); });
    await waitFor(() => expect(result.current.status).toBe("closed"));
    expect(mocks.getUserMedia).toHaveBeenCalledTimes(1);
    expect(result.current.error ?? "").not.toMatch(/sign in/i);
  });

  it("lets a visitor with no account start a conversation without any sign-in warning", async () => {
    mocks.user = null;
    mocks.getSession.mockResolvedValue({ data: { session: null } });
    const { result } = mountCall();
    await act(async () => { await result.current.start(); });
    await waitFor(() => expect(result.current.status).toBe("closed"));
    expect(mocks.getUserMedia).toHaveBeenCalledTimes(1);
    expect(result.current.error ?? "").not.toMatch(/sign in/i);
  });

  it("still starts as a guest when the stored session cannot be read", async () => {
    mocks.getSession.mockRejectedValue(new Error("storage unavailable"));
    const { result } = mountCall();
    await act(async () => { await result.current.start(); });
    await waitFor(() => expect(result.current.status).toBe("closed"));
    expect(mocks.getUserMedia).toHaveBeenCalledTimes(1);
  });

  it("shows connecting immediately, prevents duplicate starts and allows cancellation", async () => {
    let finish: ((value: { data: { session: { access_token: string } } }) => void) | undefined;
    mocks.getSession.mockImplementation(() => new Promise((resolve) => { finish = resolve; }));
    const { result } = mountCall();
    let pending: Promise<void> | undefined;
    act(() => { pending = result.current.start(); });
    expect(result.current.status).toBe("connecting");
    await waitFor(() => expect(mocks.getSession).toHaveBeenCalledTimes(1));
    await act(async () => { await result.current.start(); });
    expect(mocks.getSession).toHaveBeenCalledTimes(1);
    act(() => { result.current.stop(); });
    await act(async () => {
      finish?.({ data: { session: { access_token: "test-token" } } });
      await pending;
    });
    expect(result.current.status).toBe("closed");
    expect(mocks.getUserMedia).not.toHaveBeenCalled();
  });
});