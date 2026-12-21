import { useState } from 'react';
import Dialog from '../../../components/ui/Dialog';
import FilterChips from '../../../components/ui/FilterChips';
import Skeleton from '../../../components/ui/Skeleton';
import { formatMoney } from '../../../lib/money';
import { useExpenseSummary } from '../hooks';

type RangePreset = 'today' | 'week' | 'month' | 'all';

function startOfDay(date: Date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);

  return copy;
}

function rangeFor(preset: RangePreset) {
  const today = startOfDay(new Date());

  switch (preset) {
    case 'week': {
      const from = new Date(today);
      from.setDate(from.getDate() - ((from.getDay() + 6) % 7));

      return { from: from.toISOString(), to: new Date(from.getTime() + 7 * 24 * 60 * 60 * 1000 - 1).toISOString() };
    }
    case 'month': {
      const from = new Date(today.getFullYear(), today.getMonth(), 1);

      return { from: from.toISOString(), to: new Date(today.getFullYear(), today.getMonth() + 1, 1).toISOString() };
    }
    case 'all':
      return { from: new Date(2000, 0, 1).toISOString(), to: new Date(2100, 0, 1).toISOString() };
    default:
      return { from: today.toISOString(), to: new Date(today.getTime() + 24 * 60 * 60 * 1000).toISOString() };
  }
}

const RANGE_OPTIONS: { value: RangePreset; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This week' },
  { value: 'month', label: 'This month' },
  { value: 'all', label: 'All time' },
];

// shades of green, biggest spend first so the darkest bar is always on top
const BAR_SHADES = ['bg-brand-900', 'bg-brand-700', 'bg-brand-400', 'bg-brand-400/70', 'bg-brand-400/50'] as const;

// the owner's picture of where the money went in a period
export default function ExpenseSummarySheet({ onClose }: { onClose: () => void }) {
  const [preset, setPreset] = useState<RangePreset>('month');
  const range = rangeFor(preset);
  const { summary, error, isLoading, refetch } = useExpenseSummary(range.from, range.to, true);

  const max = summary ? Math.max(1, ...summary.byCategory.map((row) => row.total)) : 1;

  return (
    <Dialog title='Expense summary' onClose={onClose}>
      <div className='mt-4'>
        <FilterChips scrollable ariaLabel='Summary date range' options={RANGE_OPTIONS} value={preset} onChange={(value) => setPreset(value as RangePreset)} />
      </div>

      {isLoading ? (
        <div role='status' className='mt-6'>
          <span className='sr-only'>Loading summary…</span>
          <div aria-hidden className='space-y-3'>
            <Skeleton className='h-10 w-1/2' />
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className='h-7 w-full' />
            ))}
          </div>
        </div>
      ) : error ? (
        <div className='mt-6'>
          <p role='alert' className='text-danger'>
            {error.message}
          </p>
          <button type='button' onClick={() => refetch()} className='mt-2 font-semibold text-brand-700 underline-offset-4 hover:underline'>
            Try again
          </button>
        </div>
      ) : summary ? (
        <>
          <div className='mt-6 flex flex-wrap items-end justify-between gap-3'>
            <div>
              <p className='text-sm font-semibold text-muted'>Total</p>
              <p className='text-3xl font-extrabold'>{formatMoney(summary.total)}</p>
            </div>
            <p className='text-sm text-muted'>
              {summary.count} {summary.count === 1 ? 'expense' : 'expenses'}
            </p>
          </div>

          {summary.byCategory.length === 0 ? (
            <p className='mt-6 text-muted'>No expenses in this period.</p>
          ) : (
            <ul className='mt-6 space-y-4'>
              {summary.byCategory.map((row, index) => (
                <li key={row.categoryId ?? row.categoryName}>
                  <div className='flex items-center justify-between gap-3 text-sm'>
                    <span className='min-w-0 truncate font-semibold'>{row.categoryName}</span>
                    <span className='shrink-0 font-bold'>{formatMoney(row.total)}</span>
                  </div>
                  <div aria-hidden className='mt-1.5 h-3 overflow-hidden rounded-full bg-line'>
                    <div className={`h-full rounded-full ${BAR_SHADES[Math.min(index, BAR_SHADES.length - 1)]}`} style={{ width: `${Math.max(3, Math.round((row.total / max) * 100))}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : null}
    </Dialog>
  );
}
