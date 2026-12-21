import { Navigate, Outlet, useLocation } from 'react-router-dom';
import BootSplash from '../components/ui/BootSplash';
import { PRIMARY_BUTTON_CLASS } from '../components/ui/formStyles';
import ChangePasswordPage from '../features/auth/pages/ChangePasswordPage';
import { useAuth } from '../features/auth/useAuth';
import { PATHS } from './paths';

export default function ProtectedRoute() {
  const { status, session, retry } = useAuth();
  const location = useLocation();

  if (status === 'booting') return <BootSplash />;

  if (status === 'offline') {
    return (
      <div className='mx-auto max-w-sm px-5 py-16 text-center'>
        <p className='text-muted'>We can't reach SmartBiz right now. Check your connection.</p>
        <button type='button' onClick={retry} className={`${PRIMARY_BUTTON_CLASS} mt-6`}>
          Try again
        </button>
      </div>
    );
  }

  if (status === 'anonymous') {
    // the front door: a signed-out visitor at the root meets Welcome first
    if (location.pathname === PATHS.dashboard) return <Navigate to={PATHS.welcome} replace />;

    // keep the page the user was on, so login can bring them straight back
    const redirect = `${location.pathname}${location.search}`;
    const to = redirect.startsWith('/') && !redirect.startsWith(PATHS.login) ? `${PATHS.login}?redirect=${encodeURIComponent(redirect)}` : PATHS.login;

    return <Navigate to={to} replace />;
  }

  // while this holds, only changing the password (and signing out) is reachable
  if (session?.mustChangePassword) return <ChangePasswordPage />;

  return <Outlet />;
}
