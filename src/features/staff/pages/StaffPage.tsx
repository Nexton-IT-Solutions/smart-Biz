import { BanknotesIcon, CubeIcon, PlusIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import LoadError from '../../../components/ui/LoadError';
import Skeleton from '../../../components/ui/Skeleton';
import { PRIMARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { initialsOf } from '../../../lib/initials';
import { staffDetailPath } from '../../../routes/paths';
import AddCashierDialog from '../components/AddCashierDialog';
import StaffStatusPill from '../components/StaffStatusPill';
import { useStaff } from '../hooks';
import type { StaffMember } from '../api';

function PermissionMark({ enabled, label, icon: Icon }: { enabled: boolean; label: string; icon: typeof CubeIcon }) {
  return (
    <span
      title={`${label}: ${enabled ? 'allowed' : 'not allowed'}`}
      aria-label={`${label}: ${enabled ? 'allowed' : 'not allowed'}`}
      className={`grid size-9 place-items-center rounded-full ${enabled ? 'bg-brand-400/15 text-brand-700' : 'bg-notice text-faint'}`}
    >
      <Icon aria-hidden className='size-5' />
    </span>
  );
}

function PermissionSummary({ member }: { member: StaffMember }) {
  return (
    <span className='flex shrink-0 gap-1.5'>
      <PermissionMark enabled={member.canAddProducts} label='Can add products' icon={CubeIcon} />
      <PermissionMark enabled={member.canRecordExpenses} label='Can record expenses' icon={BanknotesIcon} />
    </span>
  );
}

export default function StaffPage() {
  const { staff, error, isLoading, refetch } = useStaff(true);
  const [addingCashier, setAddingCashier] = useState(false);

  return (
    <main className='mx-auto max-w-4xl px-5 py-8 pb-28'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <h1 className='text-[22px] font-extrabold'>Staff</h1>
        <button type='button' onClick={() => setAddingCashier(true)} className={`${PRIMARY_BUTTON_CLASS} min-h-11 w-auto px-4`}>
          <PlusIcon aria-hidden className='mr-1.5 size-5' /> Add cashier
        </button>
      </div>

      {isLoading ? (
        <div role='status' className='mt-6'>
          <span className='sr-only'>Loading staff…</span>
          <Skeleton className='h-72 rounded-2xl' />
        </div>
      ) : error ? (
        <LoadError message={error.message} onRetry={() => refetch()} />
      ) : !staff || staff.length === 0 ? (
        <div className='mt-6 rounded-2xl border border-dashed border-line bg-surface p-8 text-center text-muted'>
          <p>No staff yet. Add your first cashier to get started.</p>
        </div>
      ) : (
        <ul className='mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface'>
          {staff.map((member) => (
            <li key={member.id}>
              <Link
                to={staffDetailPath(member.id)}
                aria-label={`View ${member.fullName}`}
                className='flex min-h-20 items-center gap-3 px-4 py-3 transition hover:bg-field focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-900'
              >
                <span aria-hidden className='grid size-12 shrink-0 place-items-center rounded-full bg-notice font-bold text-brand-700'>
                  {initialsOf(member.fullName)}
                </span>
                <div className='min-w-0 flex-1'>
                  <p className='flex flex-wrap items-center gap-2 font-semibold'>
                    <span className='wrap-anywhere'>{member.fullName}</span>
                    <StaffStatusPill member={member} />
                  </p>
                  <p className='mt-0.5 truncate text-sm text-muted'>{member.email ?? 'No email'}</p>
                </div>
                <PermissionSummary member={member} />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {addingCashier && <AddCashierDialog onClose={() => setAddingCashier(false)} />}
    </main>
  );
}
