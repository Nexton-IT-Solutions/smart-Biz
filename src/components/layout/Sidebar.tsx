import {
  ArrowRightOnRectangleIcon,
  BanknotesIcon,
  ClipboardDocumentListIcon,
  CubeIcon,
  EllipsisHorizontalIcon,
  ExclamationTriangleIcon,
  HomeIcon,
  ShoppingCartIcon,
  UserCircleIcon,
  UserGroupIcon,
  UsersIcon,
} from '@heroicons/react/24/outline';
import type { ComponentType, SVGProps } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../features/auth/useAuth';
import { useCan } from '../../features/profile/hooks';
import { PATHS } from '../../routes/paths';
import Logo from './Logo';

interface SidebarLink {
  to: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

const BASE_LINKS: SidebarLink[] = [
  { to: PATHS.dashboard, label: 'Dashboard', icon: HomeIcon },
  { to: PATHS.sell, label: 'Sell', icon: ShoppingCartIcon },
  { to: PATHS.sales, label: 'Sales', icon: ClipboardDocumentListIcon },
  { to: PATHS.products, label: 'Products', icon: CubeIcon },
  { to: PATHS.lowStock, label: 'Low stock', icon: ExclamationTriangleIcon },
  { to: PATHS.customers, label: 'Customers', icon: UsersIcon },
  { to: PATHS.profile, label: 'Profile', icon: UserCircleIcon },
];

// shown so the shape of the panel is clear, but there is no more screen yet,
// so it is disabled rather than a dead link
const SOON_LINKS: { label: string; icon: ComponentType<SVGProps<SVGSVGElement>> }[] = [
  { label: 'More', icon: EllipsisHorizontalIcon },
];

const ROLE_LABELS = { OWNER: 'Owner', CASHIER: 'Cashier', ADMIN: 'Admin' } as const;

function initialsOf(name: string | undefined) {
  if (!name) return '?';

  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}

export default function Sidebar() {
  const { session, signOut } = useAuth();
  // expenses and staff only appear for people allowed to use them; when a
  // permission is revoked mid-session the ['me'] refetch hides them again
  const { isOwner, canRecordExpenses } = useCan();
  const links = [
    ...BASE_LINKS,
    ...(canRecordExpenses ? [{ to: PATHS.expenses, label: 'Expenses', icon: BanknotesIcon }] : []),
    ...(isOwner ? [{ to: PATHS.staff, label: 'Staff', icon: UserGroupIcon }] : []),
  ];

  return (
    <>
      {/* the panel itself, on larger screens */}
      <aside className='sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-line bg-surface print:hidden lg:flex'>
        <div className='px-5 pt-6'>
          <Logo />
        </div>

        <nav aria-label='Main' className='mt-8 flex-1 space-y-1 px-3'>
          <p className='px-3 pb-2 text-xs font-bold tracking-wider text-faint'>MAIN</p>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-3 rounded-lg px-3 font-semibold transition focus-visible:outline-2 focus-visible:outline-brand-900 ${
                  isActive ? 'bg-brand-400/20 font-bold text-brand-900' : 'text-muted hover:bg-notice hover:text-ink'
                }`
              }
            >
              <link.icon aria-hidden className='size-5 shrink-0' />
              {link.label}
            </NavLink>
          ))}

          {SOON_LINKS.map((link) => (
            <span
              key={link.label}
              aria-disabled='true'
              title='Coming soon'
              className='flex min-h-11 cursor-not-allowed items-center gap-3 rounded-lg px-3 font-semibold text-muted/70'
            >
              <link.icon aria-hidden className='size-5 shrink-0' />
              {link.label}
            </span>
          ))}
        </nav>

        <div className='flex items-center gap-3 border-t border-line px-5 py-4'>
          <span aria-hidden className='grid size-10 shrink-0 place-items-center rounded-full bg-brand-400 text-sm font-extrabold text-white'>
            {initialsOf(session?.fullName)}
          </span>
          <div className='min-w-0 flex-1'>
            <p className='truncate font-semibold'>{session?.fullName}</p>
            <p className='text-sm text-muted'>{session ? ROLE_LABELS[session.role] : ''}</p>
          </div>
          <button
            type='button'
            onClick={signOut}
            aria-label='Sign out'
            title='Sign out'
            className='grid size-10 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-notice hover:text-ink focus-visible:outline-2 focus-visible:outline-brand-900'
          >
            <ArrowRightOnRectangleIcon aria-hidden className='size-5' />
          </button>
        </div>
      </aside>

      {/* a top bar stands in for the panel on small screens */}
      <header className='bg-brand-900 text-white print:hidden lg:hidden'>
        <div className='px-5 pt-4'>
          <Logo />
        </div>
        <nav aria-label='Main' className='flex gap-x-5 overflow-x-auto px-5'>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2 border-b-2 py-3 font-semibold focus-visible:outline-2 focus-visible:outline-white ${
                  isActive ? 'border-brand-400 text-white' : 'border-transparent text-white/70 hover:text-white'
                }`
              }
            >
              <link.icon aria-hidden className='size-5 shrink-0' />
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>
    </>
  );
}
