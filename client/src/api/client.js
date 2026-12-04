// Every call to the backend goes through this file.
// Endpoints match docs/api-contract.md exactly.
import { useMemo } from 'react';
import { useSession } from '../auth/SessionProvider.jsx';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// Low-level request helper. Throws ApiError on any non-2xx response.
export async function request(path, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'network_error', 'Could not reach the server. Is the backend running?');
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, data.error || 'error', data.message || 'Something went wrong.');
  }
  return data;
}

// Public auth calls (used by SessionProvider).
export const authApi = {
  signup: (email, password) => request('/auth/signup', { method: 'POST', body: { email, password } }),
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  me: (token) => request('/auth/me', { token }),
};

// Hook returning the protected API calls bound to the current token.
// Any 401 clears the session, which sends the user back to /login.
export function useApi() {
  const { accessToken, handleUnauthorized } = useSession();

  return useMemo(() => {
    async function authed(path, options = {}) {
      try {
        return await request(path, { ...options, token: accessToken });
      } catch (err) {
        if (err.status === 401) handleUnauthorized();
        throw err;
      }
    }

    return {
      getCities: () => authed('/cities'),
      search: ({ city, check_in, check_out, program }) => {
        const params = new URLSearchParams({ city, check_in, check_out });
        if (program) params.set('program', program);
        return authed(`/search?${params.toString()}`);
      },
      getWatchlist: () => authed('/watchlist'),
      addToWatchlist: ({ hotel_id, check_in, check_out }) =>
        authed('/watchlist', { method: 'POST', body: { hotel_id, check_in, check_out } }),
      removeFromWatchlist: (id) => authed(`/watchlist/${id}`, { method: 'DELETE' }),
    };
  }, [accessToken, handleUnauthorized]);
}
