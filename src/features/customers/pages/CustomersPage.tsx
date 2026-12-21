import { MagnifyingGlassIcon, PlusIcon } from '@heroicons/react/24/outline';
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import FilterChips from '../../../components/ui/FilterChips';
import LoadError from '../../../components/ui/LoadError';
import Skeleton from '../../../components/ui/Skeleton';
import { formatMoney } from '../../../lib/money';
import { initialsOf } from '../../../lib/initials';
import { PATHS, customerDetailPath } from '../../../routes/paths';
import { usePermissions } from '../../profile/hooks';
import { useCustomersInfinite } from '../hooks';

export default function CustomersPage() {
  const [searchParams] = useSearchParams();
  const { isOwner } = usePermissions();
  const [search, setSearch] = useState(() => searchParams.get('search') ?? '');
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [onlyDebt, setOnlyDebt] = useState(false);
  const { customers, error, isLoading, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useCustomersInfinite(debouncedSearch, onlyDebt);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 250);

    return () => clearTimeout(timer);
  }, [search]);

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
    <main className='mx-auto max-w-4xl px-5 py-8 pb-28'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <h1 className='text-[22px] font-extrabold'>Customers</h1>
        <Link
          to={PATHS.debtors}
          className='inline-flex min-h-11 items-center rounded-full bg-warn/10 px-4 text-sm font-semibold text-warn transition hover:bg-warn/15 focus-visible:outline-2 focus-visible:outline-brand-900'
        >
          Who owes money
        </Link>
      </div>

      <div className='relative mt-4'>
        <MagnifyingGlassIcon aria-hidden className='pointer-events-none absolute left-3.5 top-3.5 size-5 text-faint' />
        <label htmlFor='customer-search' className='sr-only'>
          Search customers by name or phone
        </label>
        <input
          id='customer-search'
          type='search'
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder='Search by name or phone...'
          className='h-12 w-full min-w-0 rounded-lg border border-line bg-field pl-10 pr-4 text-[15px] text-ink outline-none transition placeholder:text-faint focus:border-brand-900 focus:ring-4 focus:ring-brand-400/25'
        />
      </div>

      <div className='mt-4'>
        <FilterChips
          ariaLabel='Filter customers'
          value={onlyDebt ? 'debt' : 'all'}
          onChange={(value) => setOnlyDebt(value === 'debt')}
          options={[
            { value: 'all', label: 'All' },
            { value: 'debt', label: 'Owes money' },
          ]}
        />
      </div>

      {isLoading ? (
        <div role='status' className='mt-4'>
          <span className='sr-only'>Loading customers…</span>
          <div aria-hidden className='overflow-hidden rounded-2xl border border-line bg-surface'>
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className='flex items-center gap-3 border-b border-line px-4 py-3 last:border-b-0'>
                <Skeleton className='size-12 shrink-0 rounded-full' />
                <div className='flex-1 space-y-2'>
                  <Skeleton className='h-4 w-2/5' />
                  <Skeleton className='h-3 w-1/4' />
                </div>
                <Skeleton className='h-4 w-16' />
              </div>
            ))}
          </div>
        </div>
      ) : error ? (
        <LoadError message={error.message} onRetry={() => refetch()} />
      ) : customers.length === 0 ? (
        <div className='mt-4 rounded-2xl border border-dashed border-line bg-surface p-8 text-center text-muted'>
          {onlyDebt ? 'Nobody owes money right now.' : search.trim() ? 'No customers match your search.' : 'No customers yet.'}
        </div>
      ) : (
        <>
          <ul className='mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface'>
            {customers.map((customer) => (
              <li key={customer.id}>
                <Link
                  to={customerDetailPath(customer.id)}
                  aria-label={`View ${customer.name}`}
                  className='flex min-h-20 items-center gap-3 px-4 py-3 transition hover:bg-field focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-900'
                >
                  <span aria-hidden className='grid size-12 shrink-0 place-items-center rounded-full bg-notice font-bold text-brand-700'>
                    {initialsOf(customer.name)}
                  </span>
                  <div className='min-w-0 flex-1'>
                    <p className='truncate font-semibold'>{customer.name}</p>
                    <p className='mt-0.5 truncate text-sm text-muted'>{customer.phone ?? 'No phone number'}</p>
                  </div>
                  {customer.balance > 0 ? (
                    <span className='shrink-0 font-bold whitespace-nowrap text-danger'>{formatMoney(customer.balance)}</span>
                  ) : (
                    <span aria-label='No balance owed' className='shrink-0 font-bold text-faint'>
                      —
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>

          <div ref={sentinelRef} aria-hidden />
          {isFetchingNextPage && <p className='mt-4 text-center text-muted'>Loading more customers...</p>}
        </>
      )}

      {isOwner && (
        <Link
          to={PATHS.newCustomer}
          aria-label='Add customer'
          title='Add customer'
          className='fixed bottom-6 right-6 z-40 grid size-14 place-items-center rounded-full bg-brand-900 text-white shadow-lg transition hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900'
        >
          <PlusIcon aria-hidden className='size-7' />
        </Link>
      )}
    </main>
  );
}
