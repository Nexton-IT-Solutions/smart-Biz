import { Outlet } from 'react-router-dom';
import BrandPanel from './BrandPanel';
import Logo from './Logo';

export default function AuthLayout() {
  return (
    <div className='min-h-dvh lg:grid lg:grid-cols-[44%_1fr]'>
      <BrandPanel />
      <div className='min-w-0'>
        {/* phones have no room for the panel, so only the logo stays */}
        <header className='bg-brand-900 px-5 py-4 text-white lg:hidden'>
          <Logo />
        </header>
        <main className='mx-auto w-full max-w-[32.5rem] px-5 py-8 lg:pt-14'>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
