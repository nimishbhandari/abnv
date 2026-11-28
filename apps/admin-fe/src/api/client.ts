import { createApiClient } from "@abnv/shared";

const TOKEN_KEY = "abnv.admin.token";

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
    // storage blocked — session lasts for this tab only
  }
}

export const api = createApiClient({
  baseUrl: import.meta.env.VITE_API_URL || "/api",
  getToken: readToken,
  onUnauthorized: () => {
    writeToken(null);
    window.location.assign("/login");
  },
});
