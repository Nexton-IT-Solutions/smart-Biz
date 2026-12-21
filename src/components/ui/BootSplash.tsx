import Logo from '../layout/Logo';

// shown while the session is being restored, so there is no flash of login
export default function BootSplash() {
  return (
    <div className='grid min-h-dvh place-items-center bg-surface'>
      <div className='flex flex-col items-center gap-6' role='status'>
        <Logo />
        <span aria-hidden className='size-10 animate-spin rounded-full border-4 border-line border-t-brand-700' />
        <span className='sr-only'>Loading SmartBiz…</span>
      </div>
    </div>
  );
}
