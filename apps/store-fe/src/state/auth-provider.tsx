import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { AuthResponse, User } from "@abnv/shared";
import { api, readToken, writeToken } from "../api/client.ts";
import { AuthContext, type AuthState } from "./auth-context.ts";

/** Restores the session from the stored token and exposes sign in / out. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setLoading] = useState(() => readToken() !== null);

  useEffect(() => {
    if (!readToken()) return;
    api
      .get<AuthResponse>("/auth/me")
      .then((response) => setUser(response.user))
      .catch(() => writeToken(null))
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user,
      isLoading,
      signIn: (response) => {
        writeToken(response.token);
        setUser(response.user);
        void queryClient.invalidateQueries({ queryKey: ["my-orders"] });
      },
      signOut: () => {
        writeToken(null);
        setUser(null);
        queryClient.removeQueries({ queryKey: ["my-orders"] });
      },
    }),
    [user, isLoading, queryClient],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
