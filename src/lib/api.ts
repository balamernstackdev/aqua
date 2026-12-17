const RAW_API_BASE = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

/**
 * Resolves a relative `/api/...` path against `VITE_API_URL` when set
 * (e.g. `https://aqua-backend-62rw.onrender.com` in production), or keeps it
 * relative for local Vite dev proxy and Vercel rewrites.
 */
export function apiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return RAW_API_BASE ? `${RAW_API_BASE}${normalizedPath}` : normalizedPath;
}

/**
 * Wrapper around `fetch` that targets `apiUrl(path)` and sends credentials (`include`)
 * so `HttpOnly` session cookies work both same-origin and cross-origin.
 */
export function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  return fetch(apiUrl(path), {
    credentials: 'include',
    ...init,
  });
}
