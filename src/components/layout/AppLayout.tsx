import { Outlet } from 'react-router-dom';
import OfflineBanner from './OfflineBanner';
import Sidebar from './Sidebar';

export default function AppLayout() {
  return (
    <div className='min-h-screen bg-surface lg:flex'>
      <Sidebar />
      <div className='min-w-0 flex-1'>
        <OfflineBanner />
        <Outlet />
      </div>
    </div>
  );
}
