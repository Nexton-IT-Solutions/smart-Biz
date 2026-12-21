import { ChatBubbleLeftEllipsisIcon, PhoneIcon } from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';
import LoadError from '../../../components/ui/LoadError';
import Skeleton from '../../../components/ui/Skeleton';
import StatCard from '../../../components/ui/StatCard';
import { formatMoney } from '../../../lib/money';
import { initialsOf } from '../../../lib/initials';
import { whatsappLink } from '../../../lib/phone';
import { customerDetailPath } from '../../../routes/paths';
import { useProfile } from '../../profile/hooks';
import { useDebtors } from '../hooks';

function reminderMessage(firstName: string, balance: number, businessName?: string | null) {
  const amount = balance.toLocaleString('en-GH', { maximumFractionDigits: 2 });

  return `Hello ${firstName}, a friendly reminder you owe GH₵ ${amount}${businessName ? ` at ${businessName}` : ''}. Thank you.`;
}

export default function DebtorsPage() {
  const { profile } = useProfile();
  const { debtors, error, isLoading, refetch } = useDebtors();

  const totalOwed = (debtors ?? []).reduce((sum, debtor) => sum + debtor.balance, 0);
  const totalOverdue = (debtors ?? []).reduce((sum, debtor) => sum + debtor.overdueAmount, 0);

  return (
    <main className='mx-auto max-w-4xl px-5 py-8'>
      <h1 className='text-[22px] font-extrabold'>Who owes money</h1>
      <p className='mt-1 text-muted'>Customers with a credit balance, biggest first.</p>

      {isLoading ? (
        <div role='status' className='mt-6'>
          <span className='sr-only'>Loading debtors…</span>
          <div aria-hidden className='grid grid-cols-3 gap-4'>
            <Skeleton className='h-28 rounded-2xl' />
            <Skeleton className='h-28 rounded-2xl' />
            <Skeleton className='h-28 rounded-2xl' />
          </div>
          <Skeleton className='mt-4 h-72 rounded-2xl' />
        </div>
      ) : error ? (
        <LoadError message={error.message} onRetry={() => refetch()} />
      ) : (
        <>
          <div className='mt-6 grid grid-cols-3 gap-4'>
            <StatCard label='Total owed' value={formatMoney(totalOwed)} />
            <StatCard label='Overdue' value={formatMoney(totalOverdue)} tone={totalOverdue > 0 ? 'danger' : 'default'} />
            <StatCard label='Debtors' value={String(debtors?.length ?? 0)} />
          </div>

          {!debtors || debtors.length === 0 ? (
            <p className='mt-4 rounded-2xl border border-dashed border-line bg-surface p-8 text-center text-muted'>Nobody owes money right now.</p>
          ) : (
            <ul className='mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface'>
              {debtors.map((debtor) => (
                <li key={debtor.id} className='flex min-h-20 items-center gap-3 px-4 py-3'>
                  <Link to={customerDetailPath(debtor.id)} className='flex min-w-0 flex-1 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-brand-900' aria-label={`View ${debtor.name}`}>
                    <span aria-hidden className='grid size-12 shrink-0 place-items-center rounded-full bg-notice font-bold text-brand-700'>
                      {initialsOf(debtor.name)}
                    </span>
                    <span className='min-w-0'>
                      <span className='flex flex-wrap items-center gap-2 font-semibold'>
                        <span className='wrap-anywhere'>{debtor.name}</span>
                        {debtor.isOverdue && <span className='rounded-full bg-danger/10 px-2 py-0.5 text-xs font-semibold text-danger'>Overdue</span>}
                      </span>
                      <span className='mt-0.5 block truncate text-sm text-muted'>{debtor.phone ?? 'No phone number'}</span>
                    </span>
                  </Link>

                  <span className='shrink-0 font-extrabold whitespace-nowrap text-danger'>{formatMoney(debtor.balance)}</span>

                  {debtor.phone && (
                    <span className='flex shrink-0 gap-2'>
                      <a
                        href={`tel:${debtor.phone}`}
                        aria-label={`Call ${debtor.name}`}
                        title={`Call ${debtor.name}`}
                        className='grid size-11 place-items-center rounded-full border border-line text-brand-700 transition hover:bg-notice focus-visible:outline-2 focus-visible:outline-brand-900'
                      >
                        <PhoneIcon aria-hidden className='size-5' />
                      </a>
                      <a
                        href={whatsappLink(debtor.phone, reminderMessage(debtor.name.split(/\s+/)[0], debtor.balance, profile?.businessName))}
                        target='_blank'
                        rel='noreferrer'
                        aria-label={`WhatsApp reminder to ${debtor.name}`}
                        title='Send a WhatsApp reminder'
                        className='grid size-11 place-items-center rounded-full border border-line text-brand-700 transition hover:bg-notice focus-visible:outline-2 focus-visible:outline-brand-900'
                      >
                        <ChatBubbleLeftEllipsisIcon aria-hidden className='size-5' />
                      </a>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}
