import type { Session } from '../features/auth/api';
import { request } from './client';

let inFlight: Promise<Session> | null = null;

// the refresh cookie works only once, so callers that arrive together
// must share one request
export function refreshSession(): Promise<Session> {
  if (!inFlight) {
    inFlight = oneTabAtATime(() =>
      request<Session>('/auth/refresh', { method: 'POST', fallbackError: 'Could not restore your session' }),
    ).finally(() => {
      inFlight = null;
    });
  }
  return inFlight;
}

// tabs share the cookie too. Without lock support (plain http on a network
// address) the request just goes ahead
function oneTabAtATime<T>(task: () => Promise<T>): Promise<T> {
  return navigator.locks ? (navigator.locks.request('smartbiz-refresh', task) as Promise<T>) : task();
}
