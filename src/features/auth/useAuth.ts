import { createContext, useContext } from 'react';
import type { Session } from './api';

// booting: the session restore is in flight, so a splash shows instead of
// the login page. "offline" means we could not check: it is not signed out.
// mustChangePassword rides on the session and gates the router (see ProtectedRoute)
export type AuthStatus = 'booting' | 'anonymous' | 'authenticated' | 'offline';

export interface AuthContextValue {
  status: AuthStatus;
  session: Session | null;
  signIn: (session: Session) => void;
  signOut: () => void;
  retry: () => void;
  passwordChanged: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
