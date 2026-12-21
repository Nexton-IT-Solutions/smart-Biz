import { Navigate, Outlet } from 'react-router-dom';
import LoadError from '../components/ui/LoadError';
import { usePermissions } from '../features/profile/hooks';
import { PATHS } from './paths';

// the server enforces this too; here it only avoids showing a form that would fail
export default function RoleRoute({ need }: { need: 'isOwner' | 'canAddProducts' | 'canRecordExpenses' }) {
  const permissions = usePermissions();

  if (!permissions.isReady) {
    return (
      <div className='px-5 py-8'>
        {permissions.error ? (
          <LoadError message={permissions.error.message} onRetry={() => permissions.refetch()} />
        ) : (
          <p className='text-muted'>Loading...</p>
        )}
      </div>
    );
  }

  if (!permissions[need]) return <Navigate to={PATHS.products} replace />;

  return <Outlet />;
}
