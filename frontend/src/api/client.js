// The only place that talks to the backend. UI code calls the functions in src/api/*.js.

const TOKEN_KEY = 'token';

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(status, data) {
    super(`HTTP ${status}`);
    this.status = status;
    this.data = data; // DRF error body, e.g. {"detail": "..."} or {"word": ["..."]}
  }
}

export async function request(path, { method = 'GET', body, params } = {}) {
  const url = new URL(`/api${path}`, window.location.origin);
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, value);
  });

  const headers = { 'Content-Type': 'application/json' };
  const token = tokenStorage.get();
  if (token) headers.Authorization = `Token ${token}`;

  let response;
  try {
    response = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError(0, { detail: 'Server is not reachable.' });
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && token) {
      // token expired or deleted on the server: forget it and tell AuthContext
      tokenStorage.clear();
      window.dispatchEvent(new Event('auth:expired'));
    }
    throw new ApiError(response.status, data);
  }
  return data;
}

// Turns a DRF error body into one readable line.
export function errorText(error) {
  const data = error?.data;
  if (!data) return 'Something went wrong.';
  if (typeof data.detail === 'string') return data.detail;
  return Object.entries(data)
    .map(([field, messages]) => {
      const text = Array.isArray(messages) ? messages.join(' ') : String(messages);
      return field === 'non_field_errors' ? text : `${field}: ${text}`;
    })
    .join(' ');
}
