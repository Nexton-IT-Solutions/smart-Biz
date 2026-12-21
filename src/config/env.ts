export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '');

if (!API_BASE_URL) {
  throw new Error('VITE_API_BASE_URL must be set to the API origin.');
}

export const API_PREFIX = `${API_BASE_URL}/api/v1`;
