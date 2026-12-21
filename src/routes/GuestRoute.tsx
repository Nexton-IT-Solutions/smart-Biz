import { Navigate, Outlet, useSearchParams } from 'react-router-dom';
import BootSplash from '../components/ui/BootSplash';
import { useAuth } from '../features/auth/useAuth';
import { PATHS } from './paths';

// guest pages wait for the boot check (the splash, never a flash of login);
// once signed in, the user lands where they were headed when the session ended
export default function GuestRoute() {
  const { status } = useAuth();
  const [searchParams] = useSearchParams();

  if (status === 'booting') return <BootSplash />;

  if (status === 'authenticated') {
    const redirect = searchParams.get('redirect');
    const to = redirect && redirect.startsWith('/') && !redirect.startsWith('//') && !redirect.startsWith(PATHS.login) ? redirect : PATHS.dashboard;

    return <Navigate to={to} replace />;
  }

  return <Outlet />;
}
