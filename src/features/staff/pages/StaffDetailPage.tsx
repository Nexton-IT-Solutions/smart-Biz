import { ArrowLeftIcon, BanknotesIcon, CubeIcon } from '@heroicons/react/24/outline';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import LoadError from '../../../components/ui/LoadError';
import Skeleton from '../../../components/ui/Skeleton';
import { LINK_CLASS, SECONDARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { initialsOf } from '../../../lib/initials';
import { PATHS } from '../../../routes/paths';
import type { StaffMember } from '../api';
import StaffStatusPill from '../components/StaffStatusPill';
import { staffKeys, useSetStaffStatus, useStaff, useUpdateStaffPermissions } from '../hooks';

interface PermissionToggleProps {
  label: string;
  description: string;
  enabled: boolean;
  disabled: boolean;
  icon: typeof CubeIcon;
  onToggle: (next: boolean) => void;
}

function PermissionToggle({ label, description, enabled, disabled, icon: Icon, onToggle }: PermissionToggleProps) {
  return (
    <div className='flex items-center gap-3 py-4'>
      <span aria-hidden className={`grid size-11 shrink-0 place-items-center rounded-full ${enabled ? 'bg-brand-400/15 text-brand-700' : 'bg-notice text-faint'}`}>
        <Icon className='size-6' />
      </span>
      <div className='min-w-0 flex-1'>
        <p className='font-semibold'>{label}</p>
        <p className='text-sm text-muted'>{description}</p>
      </div>
      <button
        type='button'
        role='switch'
        aria-checked={enabled}
        aria-label={label}
        disabled={disabled}
        onClick={() => onToggle(!enabled)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900 disabled:opacity-50 ${
          enabled ? 'bg-brand-700' : 'bg-line'
        }`}
      >
        <span aria-hidden className={`absolute top-1 size-5 rounded-full bg-surface shadow transition-all ${enabled ? 'left-6' : 'left-1'}`} />
      </button>
    </div>
  );
}

export default function StaffDetailPage() {
  const { id = '' } = useParams();
  const queryClient = useQueryClient();
  const { staff, error, isLoading, refetch } = useStaff(true);
  const { savePermissions } = useUpdateStaffPermissions();
  const { setStatus, isLoading: changingStatus } = useSetStaffStatus();
  const [savingKey, setSavingKey] = useState<string | null>(null);

  const member = staff?.find((candidate) => candidate.id === id);

  function toggle(member: StaffMember, key: 'canAddProducts' | 'canRecordExpenses', next: boolean) {
    const previous = staff;
    const permissions = { canAddProducts: member.canAddProducts, canRecordExpenses: member.canRecordExpenses, [key]: next };

    // flip first, ask the server second; put it back if the server refuses
    queryClient.setQueryData<StaffMember[]>(staffKeys.all, (old) =>
      old ? old.map((candidate) => (candidate.id === member.id ? { ...candidate, ...permissions } : candidate)) : old,
    );
    setSavingKey(key);
    savePermissions(
      { id: member.id, permissions },
      {
        onSettled: () => setSavingKey(null),
        onError: (failure) => {
          queryClient.setQueryData(staffKeys.all, previous);
          toast.error(failure.message);
        },
      },
    );
  }

  return (
    <main className='mx-auto max-w-xl px-5 py-8'>
      <Link to={PATHS.staff} className={`inline-flex min-h-11 items-center gap-2 ${LINK_CLASS}`}>
        <ArrowLeftIcon aria-hidden className='size-5' /> Staff
      </Link>

      <h1 className='mt-3 text-[22px] font-extrabold'>Staff detail</h1>

      {isLoading ? (
        <div role='status' className='mt-4'>
          <span className='sr-only'>Loading staff member…</span>
          <Skeleton className='h-80 rounded-2xl' />
        </div>
      ) : error ? (
        <LoadError message={error.message} onRetry={() => refetch()} />
      ) : !member ? (
        <p className='mt-4 rounded-2xl border border-dashed border-line bg-surface p-8 text-center text-muted'>This staff member no longer exists.</p>
      ) : (
        <>
          <section aria-label='Staff member' className='mt-4 rounded-2xl border border-line bg-surface p-5'>
            <div className='flex items-center gap-4'>
              <span aria-hidden className='grid size-16 shrink-0 place-items-center rounded-full bg-notice text-xl font-extrabold text-brand-700'>
                {initialsOf(member.fullName)}
              </span>
              <div className='min-w-0 flex-1'>
                <p className='flex flex-wrap items-center gap-2 text-xl font-extrabold'>
                  <span className='wrap-anywhere'>{member.fullName}</span>
                  <StaffStatusPill member={member} />
                </p>
                <p className='mt-0.5 truncate text-muted'>{member.email ?? 'No email'}</p>
                {member.phone && <p className='truncate text-muted'>{member.phone}</p>}
              </div>
            </div>

            <div className='mt-4 divide-y divide-line border-t border-line'>
              <PermissionToggle
                label='Can add products'
                description='Add new products to the shop’s stock.'
                icon={CubeIcon}
                enabled={member.canAddProducts}
                disabled={savingKey !== null || member.status === 'DISABLED'}
                onToggle={(next) => toggle(member, 'canAddProducts', next)}
              />
              <PermissionToggle
                label='Can record expenses'
                description='Add expenses and see the Expenses screen.'
                icon={BanknotesIcon}
                enabled={member.canRecordExpenses}
                disabled={savingKey !== null || member.status === 'DISABLED'}
                onToggle={(next) => toggle(member, 'canRecordExpenses', next)}
              />
            </div>

            {member.status === 'DISABLED' ? (
              <button
                type='button'
                disabled={changingStatus}
                onClick={() => setStatus({ id: member.id, disabled: false }, { onError: (failure) => toast.error(failure.message) })}
                className={`${SECONDARY_BUTTON_CLASS} mt-4 sm:w-auto sm:px-8`}
              >
                {changingStatus ? 'Enabling...' : 'Enable staff member'}
              </button>
            ) : (
              <button
                type='button'
                disabled={changingStatus}
                onClick={() => setStatus({ id: member.id, disabled: true }, { onError: (failure) => toast.error(failure.message) })}
                className='mt-4 inline-flex min-h-12 items-center justify-center rounded-lg border border-danger px-6 font-semibold text-danger transition hover:bg-danger/10 focus-visible:outline-2 focus-visible:outline-brand-900 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto'
              >
                {changingStatus ? 'Disabling...' : 'Disable staff member'}
              </button>
            )}
          </section>
        </>
      )}
    </main>
  );
}
