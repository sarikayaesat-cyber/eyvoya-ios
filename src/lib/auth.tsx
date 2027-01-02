import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

type AuthState = { user: User | null; isAdmin: boolean; loading: boolean; isPasswordRecovery: boolean };
const AuthContext = createContext<AuthState>({ user: null, isAdmin: false, loading: true, isPasswordRecovery: false });

/** Latest session announced by the auth client; lets features reuse the exact session the header reflects. */
let announcedSession: Session | null = null;
export function currentSession(): Session | null {
  const expiresAt = announcedSession?.expires_at;
  return announcedSession && (!expiresAt || expiresAt * 1000 > Date.now() + 10_000) ? announcedSession : null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, isAdmin: false, loading: true, isPasswordRecovery: false });
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    const load = async (user: User | null, recovery = false) => {
      let isAdmin = false;
      if (user) {
        const { data } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
        isAdmin = !!data;
      }
      setState((previous) => ({ user, isAdmin, loading: false, isPasswordRecovery: !!user && (recovery || previous.isPasswordRecovery) }));
    };
    supabase.auth.getUser().then(({ data }) => load(data.user));
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      announcedSession = session;
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED" && event !== "PASSWORD_RECOVERY") return;
      void load(session?.user ?? null, event === "PASSWORD_RECOVERY");
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    return () => sub.subscription.unsubscribe();
  }, [router, queryClient]);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
