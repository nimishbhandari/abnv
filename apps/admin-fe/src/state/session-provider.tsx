import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { AuthResponse } from "@abnv/shared";
import { api, readToken, writeToken } from "../api/client.ts";
import { SessionContext, type SessionState } from "./session-context.ts";

export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [auth, setAuth] = useState<AuthResponse | null>(null);
  const [isLoading, setLoading] = useState(() => readToken() !== null);

  useEffect(() => {
    if (!readToken()) return;
    api
      .get<AuthResponse>("/auth/me")
      .then(setAuth)
      .catch(() => writeToken(null))
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo<SessionState>(() => {
    const membership = auth?.memberships[0] ?? null;
    return {
      user: auth?.user ?? null,
      membership,
      isLoading,
      can: (roles) => !!membership && roles.includes(membership.role),
      signIn: (response) => {
        writeToken(response.token);
        setAuth(response);
      },
      signOut: () => {
        writeToken(null);
        setAuth(null);
        queryClient.clear();
      },
    };
  }, [auth, isLoading, queryClient]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
