const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

/**
 * Small JSON fetch wrapper used by the promotional website.
 * Always sends cookies so the FastAPI session can be reused.
 */
export async function api(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE}${path}`, {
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
