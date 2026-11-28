import { createApiClient } from "@abnv/shared";

const TOKEN_KEY = "abnv.token";

export function readToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function writeToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // storage blocked (private mode) — the session just won't persist
  }
}

export const api = createApiClient({
  baseUrl: import.meta.env.VITE_API_URL || "/api",
  getToken: readToken,
  onUnauthorized: () => writeToken(null),
});
