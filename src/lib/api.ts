const RAW_API_BASE = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const SESSION_TOKEN_KEY = 'auro_session_token_v1';

/**
 * Prefer same-origin `/api/...` when hosted on Vercel (vercel.json proxies `/api/*`
 * to Render), so session cookies stay first-party instead of being blocked as
 * third-party cookies in Chrome, Safari, and mobile browsers.
 */
function shouldUseSameOriginProxy(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  if (host === 'localhost' || host === '127.0.0.1') return true;
  if (host.endsWith('.vercel.app') && RAW_API_BASE.includes('onrender.com')) {
    return true;
  }
  return false;
}

export function getSessionToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return (
      window.localStorage.getItem(SESSION_TOKEN_KEY) ||
      window.sessionStorage.getItem(SESSION_TOKEN_KEY)
    );
  } catch {
    return null;
  }
}

export function setSessionToken(token: string | null | undefined, persistent = true): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SESSION_TOKEN_KEY);
    window.sessionStorage.removeItem(SESSION_TOKEN_KEY);
    if (!token) return;
    const store = persistent ? window.localStorage : window.sessionStorage;
    store.setItem(SESSION_TOKEN_KEY, token);
  } catch {
    // ignore storage quota/privacy errors
  }
}

export function clearSessionToken(): void {
  setSessionToken(null);
}

/**
 * Resolves a relative `/api/...` path against `VITE_API_URL` when set
 * (unless using a same-origin proxy on localhost/Vercel).
 */
export function apiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  if (shouldUseSameOriginProxy()) {
    return normalizedPath;
  }
  return RAW_API_BASE ? `${RAW_API_BASE}${normalizedPath}` : normalizedPath;
}

/**
 * Wrapper around `fetch` that targets `apiUrl(path)`, sends `HttpOnly` cookies
 * (`credentials: 'include'`), and attaches `Authorization: Bearer <token>` when
 * a session token is stored so auth works even when third-party cookies are blocked.
 */
export function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const token = getSessionToken();
  const headers = new Headers(init.headers);
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  return fetch(apiUrl(path), {
    credentials: 'include',
    ...init,
    headers,
  });
}
