import { ChevronDownIcon, MagnifyingGlassIcon, PlusIcon } from '@heroicons/react/24/outline';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import FilterChips from '../../../components/ui/FilterChips';
import LoadError from '../../../components/ui/LoadError';
import Skeleton from '../../../components/ui/Skeleton';
import { SECONDARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { formatMoney } from '../../../lib/money';
import { PATHS, expenseEditPath } from '../../../routes/paths';
import { usePermissions } from '../../profile/hooks';
import { useStaff } from '../../staff/hooks';
import ExpenseSummarySheet from '../components/ExpenseSummarySheet';
import { useExpenseCategories, useExpenses } from '../hooks';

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

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

export default function ExpensesPage() {
  const { isOwner } = usePermissions();
  const { staff } = useStaff(isOwner);
  const { categories } = useExpenseCategories();
  const [preset, setPreset] = useState<RangePreset>('month');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [createdBy, setCreatedBy] = useState('');
  const [summaryOpen, setSummaryOpen] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 250);

    return () => clearTimeout(timer);
  }, [search]);

  const filters = useMemo(
    () => ({ ...rangeFor(preset), categoryId, search: debouncedSearch, createdBy }),
    [preset, categoryId, debouncedSearch, createdBy],
  );
  const { expenses, error, isLoading, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useExpenses(filters);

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

  const loadedTotal = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const selectClass =
    'h-11 w-full min-w-0 appearance-none rounded-lg border border-line bg-surface pl-4 pr-10 text-sm font-semibold text-ink outline-none transition focus:border-brand-900 focus:ring-4 focus:ring-brand-400/25';

  return (
    <main className='mx-auto max-w-4xl px-5 py-8 pb-28'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <h1 className='text-[22px] font-extrabold'>Expenses</h1>
        {isOwner && (
          <div className='flex flex-wrap gap-2'>
            <Link to={PATHS.expenseCategories} className='inline-flex min-h-11 items-center font-semibold text-brand-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-brand-900'>
              Manage categories
            </Link>
            <button type='button' onClick={() => setSummaryOpen(true)} className={`${SECONDARY_BUTTON_CLASS} w-auto px-4`}>
              Summary
            </button>
          </div>
        )}
      </div>

      <div className='mt-4'>
        <FilterChips scrollable ariaLabel='Date range' options={RANGE_OPTIONS} value={preset} onChange={(value) => setPreset(value as RangePreset)} />
      </div>

      <div className='mt-4 grid gap-3 sm:grid-cols-3'>
        <div className='relative sm:col-span-1'>
          <MagnifyingGlassIcon aria-hidden className='pointer-events-none absolute left-3.5 top-3 size-5 text-faint' />
          <label htmlFor='expense-search' className='sr-only'>
            Search expenses
          </label>
          <input
            id='expense-search'
            type='search'
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder='Search expenses...'
            className='h-11 w-full min-w-0 rounded-lg border border-line bg-field pl-10 pr-4 text-[15px] text-ink outline-none transition placeholder:text-faint focus:border-brand-900 focus:ring-4 focus:ring-brand-400/25'
          />
        </div>

        <div className='relative'>
          <label htmlFor='expense-category-filter' className='sr-only'>
            Filter by category
          </label>
          <select id='expense-category-filter' value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className={selectClass}>
            <option value=''>All categories</option>
            {(categories ?? []).map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <ChevronDownIcon aria-hidden className='pointer-events-none absolute right-3 top-3 size-5 text-faint' />
        </div>

        {isOwner && (
          <div className='relative'>
            <label htmlFor='expense-creator-filter' className='sr-only'>
              Filter by who recorded it
            </label>
            <select id='expense-creator-filter' value={createdBy} onChange={(event) => setCreatedBy(event.target.value)} className={selectClass}>
              <option value=''>Everyone</option>
              {(staff ?? []).map((member) => (
                <option key={member.id} value={member.id}>
                  {member.fullName}
                </option>
              ))}
            </select>
            <ChevronDownIcon aria-hidden className='pointer-events-none absolute right-3 top-3 size-5 text-faint' />
          </div>
        )}
      </div>

      <p role='status' className='mt-5 font-extrabold'>
        Total {formatMoney(loadedTotal)} · {expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'}
        {hasNextPage && <span className='ml-2 text-sm font-semibold text-muted'>(more pages)</span>}
      </p>

      {isLoading ? (
        <div role='status' className='mt-4'>
          <span className='sr-only'>Loading expenses…</span>
          <div aria-hidden className='overflow-hidden rounded-2xl border border-line bg-surface'>
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className='flex items-center gap-3 border-b border-line px-4 py-3 last:border-b-0'>
                <div className='flex-1 space-y-2'>
                  <Skeleton className='h-4 w-2/5' />
                  <Skeleton className='h-3 w-1/3' />
                </div>
                <Skeleton className='h-4 w-16' />
              </div>
            ))}
          </div>
        </div>
      ) : error ? (
        <LoadError message={error.message} onRetry={() => refetch()} />
      ) : expenses.length === 0 ? (
        <p className='mt-4 rounded-2xl border border-dashed border-line bg-surface p-8 text-center text-muted'>No expenses in this period.</p>
      ) : (
        <>
          <ul className='mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface'>
            {expenses.map((expense) => {
              const body = (
                <>
                  <div className='min-w-0 flex-1'>
                    <p className='truncate font-semibold'>{expense.name}</p>
                    <p className='mt-0.5 truncate text-sm text-muted'>
                      {formatDate(expense.date)}
                      {isOwner && expense.createdByName ? ` · by ${expense.createdByName}` : ''}
                    </p>
                  </div>
                  {expense.categoryName && (
                    <span className='inline-block shrink-0 rounded-full bg-notice px-2.5 py-1 text-xs font-medium whitespace-nowrap text-muted'>{expense.categoryName}</span>
                  )}
                  <span className='shrink-0 font-bold whitespace-nowrap'>{formatMoney(expense.amount)}</span>
                </>
              );
              const className = 'flex min-h-16 items-center gap-3 px-4 py-3';

              return (
                <li key={expense.id}>
                  {isOwner ? (
                    <Link to={expenseEditPath(expense.id)} aria-label={`Edit ${expense.name}`} className={`${className} transition hover:bg-field focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-900`}>
                      {body}
                    </Link>
                  ) : (
                    <div className={className}>{body}</div>
                  )}
                </li>
              );
            })}
          </ul>

          <div ref={sentinelRef} aria-hidden />
          {isFetchingNextPage && <p className='mt-4 text-center text-muted'>Loading more expenses...</p>}
        </>
      )}

      {summaryOpen && isOwner && <ExpenseSummarySheet onClose={() => setSummaryOpen(false)} />}

      <Link
        to={PATHS.newExpense}
        aria-label='Add expense'
        title='Add expense'
        className='fixed bottom-6 right-6 z-40 grid size-14 place-items-center rounded-full bg-brand-900 text-white shadow-lg transition hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900'
      >
        <PlusIcon aria-hidden className='size-7' />
      </Link>
    </main>
  );
}
