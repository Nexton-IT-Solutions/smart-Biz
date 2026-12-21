import { FunnelIcon } from '@heroicons/react/24/outline';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Dialog from '../../../components/ui/Dialog';
import FilterChips from '../../../components/ui/FilterChips';
import LoadError from '../../../components/ui/LoadError';
import Skeleton from '../../../components/ui/Skeleton';
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { formatMoney, totalCost } from '../../../lib/money';
import { PATHS, saleDetailPath } from '../../../routes/paths';
import { useStaff } from '../../staff/hooks';
import { usePermissions } from '../../profile/hooks';
import type { PaymentMethod, Sale } from '../api';
import PaymentPill from '../components/PaymentPill';
import { useSales } from '../hooks';

type RangePreset = 'today' | 'yesterday' | 'week' | 'month' | 'custom';

const RANGE_OPTIONS: { value: RangePreset; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: 'week', label: 'This week' },
  { value: 'month', label: 'This month' },
  { value: 'custom', label: 'Custom' },
];

function startOfDay(date: Date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);

  return copy;
}

function endOfDay(date: Date) {
  return new Date(startOfDay(date).getTime() + 24 * 60 * 60 * 1000 - 1);
}

function parseInputDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);

  return year && month && day ? new Date(year, month - 1, day) : startOfDay(new Date());
}

function inputDate(date: Date) {
  const pad = (part: number) => String(part).padStart(2, '0');

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// the preset as instants: today/yesterday are the device's local days
function rangeFor(preset: RangePreset, customFrom: string, customTo: string) {
  const today = startOfDay(new Date());

  switch (preset) {
    case 'yesterday': {
      const from = new Date(today.getTime() - 24 * 60 * 60 * 1000);

      return { from: from.toISOString(), to: endOfDay(from).toISOString() };
    }
    case 'week': {
      const from = new Date(today);
      from.setDate(from.getDate() - ((from.getDay() + 6) % 7));

      return { from: from.toISOString(), to: endOfDay(new Date(from.getTime() + 6 * 24 * 60 * 60 * 1000)).toISOString() };
    }
    case 'month': {
      const from = new Date(today.getFullYear(), today.getMonth(), 1);

      return { from: from.toISOString(), to: endOfDay(new Date(today.getFullYear(), today.getMonth() + 1, 0)).toISOString() };
    }
    case 'custom': {
      const from = parseInputDate(customFrom);
      const to = endOfDay(parseInputDate(customTo));

      return { from: from.toISOString(), to: (to >= from ? to : endOfDay(from)).toISOString() };
    }
    default:
      return { from: today.toISOString(), to: endOfDay(today).toISOString() };
  }
}

function saleTotal(sale: Sale) {
  return sale.totalAmount ?? sale.items.reduce((sum, item) => sum + totalCost(item.unitPrice, item.quantity), 0);
}

function formatWhen(value: string | undefined) {
  if (!value) return '—';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';

  const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }).format(date);
  if (inputDate(date) === inputDate(new Date())) return time;

  return `${new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(date)} · ${time}`;
}

export default function SalesPage() {
  const { isOwner } = usePermissions();
  const [preset, setPreset] = useState<RangePreset>('today');
  const [customFrom, setCustomFrom] = useState(() => inputDate(new Date()));
  const [customTo, setCustomTo] = useState(() => inputDate(new Date()));
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | ''>('');
  const [cashierId, setCashierId] = useState('');
  const [showVoided, setShowVoided] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  const filters = useMemo(
    () => ({ ...rangeFor(preset, customFrom, customTo), paymentMethod, cashierId, voided: showVoided }),
    [preset, customFrom, customTo, paymentMethod, cashierId, showVoided],
  );
  const { sales, error, isLoading, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useSales(filters);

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

  const loadedTotal = sales.reduce((sum, sale) => sum + saleTotal(sale), 0);
  const activeFilterCount = (paymentMethod ? 1 : 0) + (cashierId ? 1 : 0) + (showVoided ? 1 : 0);

  return (
    <main className='mx-auto max-w-4xl px-5 py-8'>
      <div className='flex items-center justify-between gap-3'>
        <h1 className='text-[22px] font-extrabold'>Sales</h1>
        <button type='button' onClick={() => setFilterOpen(true)} className={`${SECONDARY_BUTTON_CLASS} w-auto shrink-0 px-4`}>
          <FunnelIcon aria-hidden className='mr-2 size-5' /> Filter
          {activeFilterCount > 0 && (
            <span className='ml-2 rounded-full bg-brand-400 px-2 py-0.5 text-xs font-extrabold text-brand-900'>{activeFilterCount}</span>
          )}
        </button>
      </div>

      <div className='mt-4'>
        <FilterChips
          scrollable
          ariaLabel='Date range'
          options={RANGE_OPTIONS}
          value={preset}
          onChange={(value) => setPreset(value as RangePreset)}
        />
      </div>

      {preset === 'custom' && (
        <div className='mt-3 grid grid-cols-2 gap-3'>
          <div>
            <label htmlFor='sales-from' className='block text-[12.5px] font-semibold text-muted'>
              From
            </label>
            <input
              id='sales-from'
              type='date'
              value={customFrom}
              onChange={(event) => setCustomFrom(event.target.value)}
              className='mt-1.5 h-11 w-full min-w-0 rounded-lg border border-line bg-field px-3 text-[15px] text-ink outline-none transition focus:border-brand-900 focus:ring-4 focus:ring-brand-400/25'
            />
          </div>
          <div>
            <label htmlFor='sales-to' className='block text-[12.5px] font-semibold text-muted'>
              To
            </label>
            <input
              id='sales-to'
              type='date'
              value={customTo}
              onChange={(event) => setCustomTo(event.target.value)}
              className='mt-1.5 h-11 w-full min-w-0 rounded-lg border border-line bg-field px-3 text-[15px] text-ink outline-none transition focus:border-brand-900 focus:ring-4 focus:ring-brand-400/25'
            />
          </div>
        </div>
      )}

      <p role='status' className='mt-5 font-extrabold'>
        {sales.length} {sales.length === 1 ? 'sale' : 'sales'} · {formatMoney(loadedTotal)}
        {hasNextPage && <span className='ml-2 text-sm font-semibold text-muted'>(more pages)</span>}
      </p>

      {isLoading ? (
        <div role='status' className='mt-4'>
          <span className='sr-only'>Loading sales…</span>
          <div aria-hidden className='overflow-hidden rounded-2xl border border-line bg-surface'>
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className='flex items-center gap-3 border-b border-line px-4 py-3 last:border-b-0'>
                <div className='flex-1 space-y-2'>
                  <Skeleton className='h-4 w-1/3' />
                  <Skeleton className='h-3 w-1/4' />
                </div>
                <Skeleton className='h-6 w-16 rounded-full' />
                <Skeleton className='h-4 w-20' />
              </div>
            ))}
          </div>
        </div>
      ) : error ? (
        <LoadError message={error.message} onRetry={() => refetch()} />
      ) : sales.length === 0 ? (
        <div className='mt-4 rounded-2xl border border-dashed border-line bg-surface p-8 text-center text-muted'>
          <p>No sales in this period.</p>
          <Link to={PATHS.sell} className='mt-3 inline-block font-semibold text-brand-700 underline-offset-4 hover:underline'>
            Sell something now
          </Link>
        </div>
      ) : (
        <>
          <ul className='mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface'>
            {sales.map((sale, index) => (
              <li key={sale.id ?? `${sale.receiptNumber ?? 'sale'}-${index}`}>
                <Link
                  to={saleDetailPath(sale.id ?? '')}
                  aria-label={`View sale ${sale.receiptNumber ?? ''}`}
                  className='flex min-h-20 items-center gap-3 px-4 py-3 transition hover:bg-field focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-900'
                >
                  <div className='min-w-0 flex-1'>
                    <p className='flex flex-wrap items-center gap-2 font-semibold'>
                      <span className='wrap-anywhere'>{sale.receiptNumber ?? 'Sale'}</span>
                      {sale.voided && <span className='rounded bg-danger/10 px-1.5 py-0.5 text-[10px] font-extrabold tracking-wider text-danger'>VOIDED</span>}
                    </p>
                    <p className='mt-0.5 truncate text-sm text-muted'>
                      {formatWhen(sale.createdAt)} · {sale.customerName ?? 'Walk-in'}
                    </p>
                  </div>
                  <PaymentPill method={sale.paymentMethod} />
                  <span className={`shrink-0 font-bold whitespace-nowrap ${sale.voided ? 'text-muted line-through opacity-60' : ''}`}>{formatMoney(saleTotal(sale))}</span>
                </Link>
              </li>
            ))}
          </ul>

          <div ref={sentinelRef} aria-hidden />
          {isFetchingNextPage && <p className='mt-4 text-center text-muted'>Loading more sales...</p>}
        </>
      )}

      {filterOpen && (
        <SalesFilterDialog
          isOwner={isOwner}
          initial={{ paymentMethod, cashierId, showVoided }}
          onClose={() => setFilterOpen(false)}
          onApply={(next) => {
            setPaymentMethod(next.paymentMethod);
            setCashierId(next.cashierId);
            setShowVoided(next.showVoided);
            setFilterOpen(false);
          }}
        />
      )}
    </main>
  );
}

interface SalesFilterDialogProps {
  isOwner: boolean;
  initial: { paymentMethod: PaymentMethod | ''; cashierId: string; showVoided: boolean };
  onClose: () => void;
  onApply: (next: { paymentMethod: PaymentMethod | ''; cashierId: string; showVoided: boolean }) => void;
}

function SalesFilterDialog({ isOwner, initial, onClose, onApply }: SalesFilterDialogProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | ''>(initial.paymentMethod);
  const [cashierId, setCashierId] = useState(initial.cashierId);
  const [showVoided, setShowVoided] = useState(initial.showVoided);
  // cashiers only ever see their own sales, so the server scopes them already
  const { staff } = useStaff(isOwner);

  return (
    <Dialog title='Filter sales' onClose={onClose}>
      <p className='mt-4 text-[12.5px] font-semibold text-muted'>Payment method</p>
      <div className='mt-2'>
        <FilterChips
          ariaLabel='Payment method'
          value={paymentMethod}
          onChange={(value) => setPaymentMethod(value as PaymentMethod | '')}
          options={[
            { value: '', label: 'All' },
            { value: 'CASH', label: 'Cash' },
            { value: 'MOBILE_MONEY', label: 'MoMo' },
            { value: 'CREDIT', label: 'Credit' },
          ]}
        />
      </div>

      {isOwner && (
        <div className='mt-5'>
          <label htmlFor='sales-cashier' className='block text-[12.5px] font-semibold text-muted'>
            Cashier
          </label>
          <select
            id='sales-cashier'
            value={cashierId}
            onChange={(event) => setCashierId(event.target.value)}
            className='mt-2 h-12 w-full min-w-0 rounded-lg border border-line bg-field px-4 text-[15px] text-ink outline-none transition focus:border-brand-900 focus:ring-4 focus:ring-brand-400/25'
          >
            <option value=''>All cashiers</option>
            {(staff ?? []).map((member) => (
              <option key={member.id} value={member.id}>
                {member.fullName}
              </option>
            ))}
          </select>
        </div>
      )}

      <label className='mt-5 flex min-h-11 cursor-pointer items-center gap-3 font-semibold'>
        <input
          type='checkbox'
          checked={showVoided}
          onChange={(event) => setShowVoided(event.target.checked)}
          className='size-5 shrink-0 accent-brand-700'
        />
        Show voided sales
      </label>

      <div className='mt-6 flex flex-col gap-3'>
        <button type='button' onClick={() => onApply({ paymentMethod, cashierId, showVoided })} className={PRIMARY_BUTTON_CLASS}>
          Show results
        </button>
        <button type='button' onClick={onClose} className={SECONDARY_BUTTON_CLASS}>
          Cancel
        </button>
      </div>
    </Dialog>
  );
}
