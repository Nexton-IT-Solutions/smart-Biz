// empty means "same address as the app" (the /api proxy)
export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? '';

export const API_PREFIX = `${API_BASE_URL}/api/v1`;
