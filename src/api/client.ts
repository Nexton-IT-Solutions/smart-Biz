import { API_PREFIX } from '../config/env';
import { ApiError, readApiError } from './errors';

// kept in memory only, never in localStorage
let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

// gets a new token after a 401; answers false when the session is over
let renewSession: (() => Promise<boolean>) | null = null;

export function setSessionRenewer(renew: (() => Promise<boolean>) | null) {
  renewSession = renew;
}

// the server refuses everything else until a temporary password is replaced
const CHANGE_PASSWORD_FIRST = 'Change your temporary password before continuing';
let requirePasswordChange: (() => void) | null = null;

export function setPasswordChangeHandler(handler: (() => void) | null) {
  requirePasswordChange = handler;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  // shown when the server gives no message of its own
  fallbackError: string;
  // give up after this long
  timeoutMs?: number;
}

export async function request<T>(path: string, options: RequestOptions): Promise<T> {
  const sentToken = accessToken;
  let res = await send(path, options);

  // only a request that carried a token can have an expired one: a wrong
  // password on /auth/login is also a 401
  if (res.status === 401 && sentToken && renewSession) {
    // another request may have renewed it while this one was away
    if (accessToken !== sentToken || (await renewSession())) res = await send(path, options);
  }

  if (!res.ok) {
    const error = await readApiError(res, options.fallbackError);
    if (error.status === 403 && error.message === CHANGE_PASSWORD_FIRST) requirePasswordChange?.();
    throw error;
  }

  // 204: there is no body to read
  if (res.status === 204) return undefined as T;

  return res.json() as Promise<T>;
}

async function send(path: string, { method = 'GET', body, timeoutMs }: RequestOptions) {
  // for uploads the browser must set Content-Type itself, to add the boundary
  const isUpload = body instanceof FormData;
  const headers: Record<string, string> = {};
  if (body !== undefined && !isUpload) headers['Content-Type'] = 'application/json';
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  try {
    return await fetch(`${API_PREFIX}${path}`, {
      method,
      headers,
      body: isUpload ? body : body === undefined ? undefined : JSON.stringify(body),
      // reads give up after 15s so a view lands in its error state with a
      // Retry instead of spinning forever; writes set their own timeout
      signal: AbortSignal.timeout(timeoutMs ?? (method === 'GET' ? 15_000 : 60_000)),
      credentials: 'include',
    });
  } catch {
    // status 0: the request never reached the server
    throw new ApiError(0, 'Could not reach the server. Check your connection and try again.');
  }
}
