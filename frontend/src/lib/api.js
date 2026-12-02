const RAW_API_BASE = import.meta.env.VITE_API_BASE_URL || '';

/**
 * Backend origin for production builds (for example the AWS or Render API).
 * Empty in local development so Vite's `/api` proxy is used.
 */
export const API_BASE = RAW_API_BASE.replace(/\/+$/, '');

/** Absolute URL for an API path. */
export function apiUrl(path) {
  return `${API_BASE}${path}`;
}

/** Absolute WebSocket URL for a backend path. */
export function wsUrl(path) {
  if (!API_BASE) {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${protocol}//${window.location.host}${path}`;
  }
  const url = new URL(API_BASE);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${url.origin}${path}`;
}

/**
 * Small JSON fetch wrapper used by the promotional website.
 * Always sends cookies so the FastAPI session can be reused.
 */
export async function api(path, options = {}) {
  let response;

  try {
    response = await fetch(apiUrl(path), {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error('Server unavailable. Start the Orbiquant backend and try again.');
  }

  let data = {};
  try {
    data = await response.json();
  } catch {
    // Empty or non-JSON error bodies are handled by the fallback message below.
  }

  if (!response.ok) {
    throw new Error(
      typeof data.detail === 'string' ? data.detail : 'Request failed. Please retry.',
    );
  }

  return data;
}
