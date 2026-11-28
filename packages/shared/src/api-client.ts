export class ApiError extends Error {
  readonly status: number;
  readonly fields: Record<string, string>;

  constructor(status: number, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export interface ApiClientOptions {
  baseUrl: string;
  getToken: () => string | null;
  /** Called on 401 so the app can clear a stale login. */
  onUnauthorized?: () => void;
}

export interface ApiClient {
  get<T>(path: string): Promise<T>;
  post<T>(path: string, body?: unknown): Promise<T>;
  put<T>(path: string, body: unknown): Promise<T>;
  patch<T>(path: string, body: unknown): Promise<T>;
  delete(path: string): Promise<void>;
}

/** Tiny fetch wrapper used by both frontends: JSON in/out, bearer token, readable errors. */
export function createApiClient(options: ApiClientOptions): ApiClient {
  async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const headers: Record<string, string> = {};
    const token = options.getToken();
    if (token) headers.authorization = `Bearer ${token}`;
    if (body !== undefined) headers["content-type"] = "application/json";

    let response: Response;
    try {
      response = await fetch(`${options.baseUrl}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      throw new ApiError(0, "Can't reach the server. Check your connection and try again.");
    }

    if (response.status === 204) return undefined as T;
    const parsed: unknown = await response.json().catch(() => undefined);
    // A 200 that isn't JSON means the request hit the wrong server (e.g. a dev server without
    // the /api proxy returning index.html). Fail loudly instead of handing back garbage.
    if (response.ok && parsed === undefined) {
      throw new ApiError(
        response.status,
        "The server sent an unexpected response. Is the API running?",
      );
    }
    const data = (parsed ?? {}) as { error?: string; fields?: Record<string, string> };
    if (!response.ok) {
      if (response.status === 401 && token) options.onUnauthorized?.();
      throw new ApiError(response.status, data.error ?? "Something went wrong.", data.fields);
    }
    return data as T;
  }

  return {
    get: (path) => request("GET", path),
    post: (path, body) => request("POST", path, body ?? {}),
    put: (path, body) => request("PUT", path, body),
    patch: (path, body) => request("PATCH", path, body),
    delete: (path) => request("DELETE", path),
  };
}
