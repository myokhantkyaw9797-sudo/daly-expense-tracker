import type { AuthResponseDto } from "../types/api";

export const API_BASE_URL = "http://localhost:8080/api";

const ACCESS_TOKEN_KEY = "et_access_token";
const REFRESH_TOKEN_KEY = "et_refresh_token";
const USER_KEY = "et_user";

export const tokenStorage = {
  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  },
  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  },
  getUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  setAuth(auth: AuthResponseDto) {
    localStorage.setItem(ACCESS_TOKEN_KEY, auth.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, auth.refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify(auth.user));
  },
  setAccessToken(token: string) {
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
  },
  clear() {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
};

async function extractErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const data = await res.json();
      if (typeof data === "string") return data;
      if (data?.message) return data.message;
      if (data?.error) return data.error;
      if (typeof data === "object" && data !== null) {
        const firstVal = Object.values(data)[0];
        if (typeof firstVal === "string") return firstVal;
      }
    } else {
      const text = await res.text();
      if (text) return text;
    }
  } catch {
    // ignore parse error
  }
  return fallback;
}

async function tryRefreshAccessToken(): Promise<boolean> {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) return false;

  try {
    const res = await fetch(`${API_BASE_URL}/users/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return false;
    const data: AuthResponseDto = await res.json();
    if (data?.accessToken) {
      tokenStorage.setAccessToken(data.accessToken);
      if (data.refreshToken) {
        localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
      }
      if (data.user) {
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
      }
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  optionsConfig: { auth?: boolean; retryOn401?: boolean } = { auth: true, retryOn401: true }
): Promise<T> {
  const useAuth = optionsConfig.auth !== false;
  const retryOn401 = optionsConfig.retryOn401 !== false;

  const headers = new Headers(options.headers || {});
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }
  if (useAuth) {
    const token = tokenStorage.getAccessToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && useAuth && retryOn401) {
    const refreshed = await tryRefreshAccessToken();
    if (refreshed) {
      return apiRequest<T>(path, options, { auth: useAuth, retryOn401: false });
    }
  }

  if (!response.ok) {
    const msg = await extractErrorMessage(
      response,
      `Request failed (${response.status})`
    );
    throw new Error(msg);
  }

  const text = await response.text();
  if (!text) return undefined as T;

  try {
    return JSON.parse(text) as T;
  } catch {
    return text as T;
  }
}
