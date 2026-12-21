import { ExclamationTriangleIcon, MagnifyingGlassIcon, PlusIcon } from '@heroicons/react/24/outline';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import FilterChips, { type ChipOption } from '../../../components/ui/FilterChips';
import LoadError from '../../../components/ui/LoadError';
import Skeleton from '../../../components/ui/Skeleton';
import { PATHS } from '../../../routes/paths';
import { useProductCategories } from '../../product-categories/hooks';
import { usePermissions } from '../../profile/hooks';
import ProductList from '../components/ProductList';
import { useProducts } from '../hooks';

export default function ProductsPage() {
  const { products, error, refetch } = useProducts();
  const { categories } = useProductCategories();
  // owners can always add; cashiers only when the owner allows it
  const { canAddProducts } = usePermissions();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');

  // searching waits a beat so typing does not refilter on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 250);

    return () => clearTimeout(timer);
  }, [search]);

  const categoryOptions = useMemo<ChipOption[]>(
    () => [{ value: '', label: 'All' }, ...(categories ?? []).map((category) => ({ value: category.id, label: category.name }))],
    [categories],
  );

  // the API has no search or filter, so both happen here
  const term = debouncedSearch.trim().toLowerCase();
  const shown = products?.filter(
    (product) => product.name.toLowerCase().includes(term) && (!categoryId || product.categoryId === categoryId),
  );

  return (
    <main className='mx-auto max-w-6xl px-5 py-8 pb-28'>
      <h1 className='text-[22px] font-extrabold'>Products</h1>

      <div className='relative mt-4'>
        <MagnifyingGlassIcon aria-hidden className='pointer-events-none absolute left-3.5 top-3.5 size-5 text-faint' />
        <label htmlFor='product-search' className='sr-only'>
          Search products
        </label>
        <input
          id='product-search'
          type='search'
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder='Search products...'
          className='h-12 w-full min-w-0 rounded-lg border border-line bg-field pl-10 pr-4 text-[15px] text-ink outline-none transition placeholder:text-faint focus:border-brand-900 focus:ring-4 focus:ring-brand-400/25'
        />
      </div>

      <div className='mt-4 flex items-start gap-2'>
        <div className='min-w-0 flex-1'>
          <FilterChips scrollable ariaLabel='Filter by category' options={categoryOptions} value={categoryId} onChange={setCategoryId} />
        </div>
        <Link
          to={PATHS.lowStock}
          className='inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-warn/10 px-4 text-sm font-semibold whitespace-nowrap text-warn transition hover:bg-warn/15 focus-visible:outline-2 focus-visible:outline-brand-900'
        >
          <ExclamationTriangleIcon aria-hidden className='size-4' /> Low stock
        </Link>
      </div>

      {shown ? (
        <ProductList products={shown} emptyMessage={products?.length ? 'No products match your search.' : 'No products yet.'} />
      ) : error ? (
        <LoadError message={error.message} onRetry={() => refetch()} />
      ) : (
        <div role='status' className='mt-4'>
          <span className='sr-only'>Loading products…</span>
          <div aria-hidden className='overflow-hidden rounded-2xl border border-line bg-surface'>
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className='flex items-center gap-3 border-b border-line px-4 py-3 last:border-b-0'>
                <Skeleton className='size-14 shrink-0 rounded-lg' />
                <div className='flex-1 space-y-2'>
                  <Skeleton className='h-4 w-2/5' />
                  <Skeleton className='h-3 w-1/4' />
                </div>
                <Skeleton className='h-6 w-20 rounded-full' />
              </div>
            ))}
          </div>
        </div>
      )}

      {canAddProducts && (
        <Link
          to={PATHS.newProduct}
          aria-label='Add product'
          title='Add product'
          className='fixed bottom-6 right-6 z-40 grid size-14 place-items-center rounded-full bg-brand-900 text-white shadow-lg transition hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900'
        >
          <PlusIcon aria-hidden className='size-7' />
        </Link>
      )}
    </main>
  );
}
