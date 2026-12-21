import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import toast from 'react-hot-toast';
import { queryClient } from '../../app/queryClient';
import { setAccessToken, setPasswordChangeHandler, setSessionRenewer } from '../../api/client';
import { ApiError } from '../../api/errors';
import { refreshSession } from '../../api/refresh';
import { logout, type Session } from './api';
import { AuthContext, type AuthStatus } from './useAuth';

function isRejected(error: unknown) {
  return error instanceof ApiError && [400, 401, 403].includes(error.status);
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('booting');
  const [session, setSession] = useState<Session | null>(null);
  // goes up on every sign in or out, so a slow refresh that started
  // earlier cannot undo it
  const version = useRef(0);
  const authChannel = useRef<BroadcastChannel | null>(null);

  const signIn = useCallback((next: Session) => {
    version.current += 1;
    setAccessToken(next.accessToken);
    setSession(next);
    setStatus('authenticated');
  }, []);

  const clear = useCallback(() => {
    version.current += 1;
    setAccessToken(null);
    setSession(null);
    setStatus('anonymous');
    // the next person to sign in must not see this one's data
    queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== 'business-categories' });
  }, []);

  // a request came back 401: swap the cookie for a new token
  const renew = useCallback(async () => {
    const startedAt = version.current;
    try {
      const next = await refreshSession();
      if (version.current !== startedAt) return false;
      setAccessToken(next.accessToken);
      setSession(next);
      return true;
    } catch (error) {
      // a network failure is not a sign out
      if (version.current === startedAt && isRejected(error)) {
        clear();
        toast.error('Your session ended. Please log in again.');
      }
      return false;
    }
  }, [clear]);

  useEffect(() => {
    setSessionRenewer(renew);
    return () => setSessionRenewer(null);
  }, [renew]);

  // refresh a little before the token runs out, instead of waiting for a 401
  useEffect(() => {
    const expiresInMs = session?.expiresInMs;
    if (!expiresInMs) return;

    const timer = setTimeout(() => void renew(), Math.max(1_000, expiresInMs - 30_000));

    return () => clearTimeout(timer);
  }, [session, renew]);

  // signing out in one tab signs out every tab
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;

    const channel = new BroadcastChannel('smartbiz-auth');
    authChannel.current = channel;
    channel.onmessage = (event: MessageEvent) => {
      if ((event.data as { type?: string } | null)?.type === 'logout') clear();
    };

    return () => {
      channel.onmessage = null;
      channel.close();
      authChannel.current = null;
    };
  }, [clear]);

  const setMustChangePassword = useCallback((mustChangePassword: boolean) => {
    setSession((current) => current && { ...current, mustChangePassword });
  }, []);

  useEffect(() => {
    setPasswordChangeHandler(() => setMustChangePassword(true));
    return () => setPasswordChangeHandler(null);
  }, [setMustChangePassword]);

  // the access token stays the same
  const passwordChanged = useCallback(() => setMustChangePassword(false), [setMustChangePassword]);

  const restore = useCallback(() => {
    const startedAt = version.current;
    refreshSession()
      .then((next) => {
        if (version.current === startedAt) signIn(next);
      })
      .catch((error: unknown) => {
        if (version.current !== startedAt) return;
        if (isRejected(error)) clear();
        else setStatus('offline');
      });
  }, [signIn, clear]);

  useEffect(() => {
    restore();
  }, [restore]);

  const signOut = useCallback(() => {
    clear();
    // every other tab signs out too, without asking the server again
    authChannel.current?.postMessage({ type: 'logout' });
    // an explicit sign-out ends the sale; an expired session keeps it (see renew)
    try {
      Object.keys(sessionStorage)
        .filter((key) => key.startsWith('smartbiz-cart'))
        .forEach((key) => sessionStorage.removeItem(key));
    } catch {
      // storage unavailable: the in-memory session is already gone
    }
    logout().catch(() => toast.error('Signed out here, but the server could not be reached.'));
  }, [clear]);

  const retry = useCallback(() => {
    setStatus('booting');
    restore();
  }, [restore]);

  return <AuthContext.Provider value={{ status, session, signIn, signOut, retry, passwordChanged }}>{children}</AuthContext.Provider>;
}
