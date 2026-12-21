import { NavLink } from 'react-router-dom';
import { PATHS } from '../../../routes/paths';

const TABS = [
  { to: PATHS.register, label: 'Create account' },
  { to: PATHS.login, label: 'Sign in' },
];

export default function AuthTabs() {
  return (
    <nav aria-label='Account' className='flex gap-9 border-b-2 border-line'>
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            `-mb-0.5 border-b-2 pb-4 font-semibold focus-visible:outline-2 focus-visible:outline-brand-900 ${
              isActive ? 'border-brand-900 text-ink' : 'border-transparent text-faint hover:text-muted'
            }`
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
