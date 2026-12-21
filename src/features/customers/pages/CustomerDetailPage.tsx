import { ArrowLeftIcon, ChatBubbleLeftEllipsisIcon, CheckCircleIcon, PhoneIcon } from '@heroicons/react/24/outline';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import LoadError from '../../../components/ui/LoadError';
import Skeleton from '../../../components/ui/Skeleton';
import { LINK_CLASS, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { formatMoney } from '../../../lib/money';
import { initialsOf } from '../../../lib/initials';
import { whatsappLink } from '../../../lib/phone';
import { PATHS, customerEditPath, saleDetailPath } from '../../../routes/paths';
import { usePermissions } from '../../profile/hooks';
import type { CustomerTransaction } from '../api';
import RepaymentSheet from '../components/RepaymentSheet';
import { useCustomer, useCustomerTransactions } from '../hooks';

function formatDate(value: string | undefined) {
  if (!value) return '—';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

function isOverdue(entry: CustomerTransaction) {
  if (entry.kind !== 'credit_sale' || entry.voided || !entry.dueDate) return false;

  return new Date(entry.dueDate).getTime() < new Date().setHours(0, 0, 0, 0);
}

function StatementRow({ entry }: { entry: CustomerTransaction }) {
  const repayment = entry.kind === 'repayment';

  const body = (
    <>
      <div className='min-w-0 flex-1'>
        <p className={`flex flex-wrap items-center gap-2 font-semibold ${entry.voided ? 'text-muted line-through' : ''}`}>
          {repayment ? 'Repayment' : 'Credit sale'}
          {!repayment && isOverdue(entry) && (
            <span className='rounded-full bg-danger/10 px-2 py-0.5 text-xs font-semibold text-danger no-underline'>Overdue</span>
          )}
        </p>
        <p className='mt-0.5 truncate text-sm text-muted'>
          {repayment
            ? `${entry.method === 'MOBILE_MONEY' ? 'Mobile Money' : 'Cash'} · ${formatDate(entry.createdAt)}`
            : `${entry.receiptNumber ? `Receipt ${entry.receiptNumber} · ` : ''}${entry.dueDate ? `Due ${formatDate(entry.dueDate)} · ` : ''}${formatDate(entry.createdAt)}`}
        </p>
        {entry.voided && <p className='mt-0.5 text-sm text-muted'>Voided, not counted</p>}
      </div>
      <span className={`shrink-0 font-bold whitespace-nowrap ${repayment ? 'text-brand-700' : 'text-danger'} ${entry.voided ? 'line-through opacity-60' : ''}`}>
        {repayment ? '−' : '+'}
        {formatMoney(entry.amount)}
      </span>
    </>
  );

  const className = 'flex min-h-16 items-center gap-3 px-4 py-3';

  return (
    <li>
      {entry.saleId && entry.kind === 'credit_sale' ? (
        <Link to={saleDetailPath(entry.saleId)} aria-label={`View receipt ${entry.receiptNumber ?? ''}`} className={`${className} transition hover:bg-field focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-900`}>
          {body}
        </Link>
      ) : (
        <div className={className}>{body}</div>
      )}
    </li>
  );
}

export default function CustomerDetailPage() {
  const { id = '' } = useParams();
  const { isOwner } = usePermissions();
  const { customer, error, isLoading, refetch } = useCustomer(id);
  const { transactions, error: statementError, isLoading: statementLoading, refetch: refetchStatement, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useCustomerTransactions(id);
  const [repaymentOpen, setRepaymentOpen] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) void fetchNextPage();
      },
      { rootMargin: '240px' },
    );
    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <main className='mx-auto max-w-3xl px-5 py-8'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <Link to={PATHS.customers} className={`inline-flex min-h-11 items-center gap-2 ${LINK_CLASS}`}>
          <ArrowLeftIcon aria-hidden className='size-5' /> Customers
        </Link>
        {customer && isOwner && (
          <Link to={customerEditPath(customer.id)} className={`${SECONDARY_BUTTON_CLASS} w-auto px-4`}>
            Edit
          </Link>
        )}
      </div>

      <h1 className='mt-3 text-[22px] font-extrabold'>Customer detail</h1>

      {isLoading ? (
        <div role='status' className='mt-4'>
          <span className='sr-only'>Loading customer…</span>
          <Skeleton className='h-44 rounded-2xl' />
          <Skeleton className='mt-4 h-64 rounded-2xl' />
        </div>
      ) : error ? (
        <LoadError message={error.message} onRetry={() => refetch()} />
      ) : customer ? (
        <>
          <section aria-label='Customer' className='mt-4 rounded-2xl border border-brand-400/30 bg-brand-400/10 p-5'>
            <div className='flex flex-wrap items-start gap-4'>
              <span aria-hidden className='grid size-16 shrink-0 place-items-center rounded-full bg-brand-400/25 text-xl font-extrabold text-brand-900'>
                {initialsOf(customer.name)}
              </span>
              <div className='min-w-0 flex-1'>
                <p className='text-xl font-extrabold wrap-anywhere'>{customer.name}</p>
                {customer.phone && <p className='mt-0.5 text-muted'>{customer.phone}</p>}
                <div className='mt-3 flex flex-wrap gap-2'>
                  {customer.phone && (
                    <>
                      <a href={`tel:${customer.phone}`} className={`${SECONDARY_BUTTON_CLASS} w-auto px-4`}>
                        <PhoneIcon aria-hidden className='mr-2 size-5' /> Call
                      </a>
                      <a href={whatsappLink(customer.phone)} target='_blank' rel='noreferrer' className={`${SECONDARY_BUTTON_CLASS} w-auto px-4`}>
                        <ChatBubbleLeftEllipsisIcon aria-hidden className='mr-2 size-5' /> WhatsApp
                      </a>
                    </>
                  )}
                </div>
              </div>
              <div className='shrink-0 text-right'>
                {customer.balance > 0 ? (
                  <>
                    <p className='text-sm font-semibold text-muted'>Owes</p>
                    <p className='text-3xl font-extrabold text-danger'>{formatMoney(customer.balance)}</p>
                  </>
                ) : (
                  <p className='flex items-center gap-1.5 text-lg font-extrabold text-brand-700'>
                    <CheckCircleIcon aria-hidden className='size-6' /> Settled
                  </p>
                )}
              </div>
            </div>

            {customer.balance > 0 && (
              <button type='button' onClick={() => setRepaymentOpen(true)} className={`${PRIMARY_BUTTON_CLASS} mt-5 sm:w-auto sm:px-8`}>
                Record repayment
              </button>
            )}
          </section>

          <h2 className='mt-8 text-lg font-extrabold'>Statement</h2>

          {statementLoading ? (
            <p className='mt-3 text-muted'>Loading statement...</p>
          ) : statementError ? (
            <LoadError message={statementError.message} onRetry={() => refetchStatement()} />
          ) : transactions.length === 0 ? (
            <p className='mt-3 rounded-2xl border border-dashed border-line bg-surface p-8 text-center text-muted'>No credit sales or repayments yet.</p>
          ) : (
            <>
              <ul className='mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface'>
                {transactions.map((entry, index) => (
                  <StatementRow key={entry.id || `${entry.kind}-${index}`} entry={entry} />
                ))}
              </ul>
              <div ref={sentinelRef} aria-hidden />
              {isFetchingNextPage && <p className='mt-4 text-center text-muted'>Loading more...</p>}
            </>
          )}

          {repaymentOpen && <RepaymentSheet customer={customer} onClose={() => setRepaymentOpen(false)} />}
        </>
      ) : null}
    </main>
  );
}
