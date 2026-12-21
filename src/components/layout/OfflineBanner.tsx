import { useOnline } from '../../lib/useOnline';

// the slim amber strip at the top when there is no connection; loaded
// pages stay readable from the cache underneath it
export default function OfflineBanner() {
  const online = useOnline();

  if (online) return null;

  return (
    <p role='status' className='bg-warn/15 px-4 py-2 text-center text-sm font-semibold text-warn'>
      You're offline. Some things may not work.
    </p>
  );
}
