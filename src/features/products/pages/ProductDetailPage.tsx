import { ArrowLeftIcon, EllipsisVerticalIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Dialog from '../../../components/ui/Dialog';
import LoadError from '../../../components/ui/LoadError';
import Skeleton from '../../../components/ui/Skeleton';
import { LINK_CLASS, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { formatMoney } from '../../../lib/money';
import { editProductPath, PATHS } from '../../../routes/paths';
import { usePermissions } from '../../profile/hooks';
import ProductImage from '../components/ProductImage';
import RestockDialog from '../components/RestockDialog';
import StockPill from '../components/StockPill';
import { useDeleteProduct, useProduct } from '../hooks';

function formatDate(value: string) {
  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

export default function ProductDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { product, error, refetch } = useProduct(id);
  const { isOwner } = usePermissions();
  const { remove, isLoading: isDeleting } = useDeleteProduct();
  const [restocking, setRestocking] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main className='mx-auto max-w-3xl px-5 py-8'>
      <Link to={PATHS.products} className={`inline-flex min-h-11 items-center gap-2 ${LINK_CLASS}`}>
        <ArrowLeftIcon aria-hidden className='size-5' /> Products
      </Link>

      {!product && error ? (
        <LoadError message={error.message} onRetry={() => refetch()} />
      ) : !product ? (
        <div role='status' className='mt-4'>
          <span className='sr-only'>Loading product…</span>
          <Skeleton className='h-96 rounded-2xl' />
        </div>
      ) : (
        <>
          <div className='mt-4 overflow-hidden rounded-2xl border border-line bg-surface'>
            <ProductImage src={product.imageUrl} className='h-56 w-full rounded-none' />

            <div className='p-5'>
              <div className='flex flex-wrap items-start justify-between gap-3'>
                <div className='min-w-0'>
                  <h1 className='text-[22px] font-extrabold wrap-anywhere'>{product.name}</h1>
                  <p className='mt-1 text-muted'>{product.categoryName ?? 'No category'}</p>
                </div>
                <StockPill product={product} />
              </div>

              <p className='mt-4 text-2xl font-extrabold text-brand-700'>{formatMoney(product.sellingPrice)}</p>
              <p className='text-sm text-muted'>Selling price</p>

              <dl className='mt-6 divide-y divide-line border-y border-line text-[15px]'>
                <div className='flex items-center justify-between gap-3 py-3'>
                  <dt className='text-muted'>Category</dt>
                  <dd className='font-semibold'>{product.categoryName ?? 'No category'}</dd>
                </div>
                {isOwner && (
                  <>
                    <div className='flex items-center justify-between gap-3 py-3'>
                      <dt className='text-muted'>Purchase price</dt>
                      <dd className='font-semibold text-muted'>{formatMoney(product.purchasePrice)}</dd>
                    </div>
                    <div className='flex items-center justify-between gap-3 py-3'>
                      <dt className='text-muted'>Margin</dt>
                      <dd className='font-semibold text-brand-700'>
                        {formatMoney(product.sellingPrice - product.purchasePrice)}
                        {product.sellingPrice > 0 && (
                          <span className='ml-1 text-sm text-muted'>({(((product.sellingPrice - product.purchasePrice) / product.sellingPrice) * 100).toFixed(1)}%)</span>
                        )}
                      </dd>
                    </div>
                  </>
                )}
                <div className='flex items-center justify-between gap-3 py-3'>
                  <dt className='text-muted'>In stock</dt>
                  <dd className='font-semibold'>{product.quantity}</dd>
                </div>
                <div className='flex items-center justify-between gap-3 py-3'>
                  <dt className='text-muted'>Minimum stock</dt>
                  <dd className='font-semibold'>{product.minStockThreshold !== null ? product.minStockThreshold : 'Not set'}</dd>
                </div>
                <div className='flex items-center justify-between gap-3 py-3'>
                  <dt className='text-muted'>Status</dt>
                  <dd className='font-semibold'>{product.active ? 'Active' : 'Inactive'}</dd>
                </div>
                <div className='flex items-center justify-between gap-3 py-3'>
                  <dt className='text-muted'>Added</dt>
                  <dd className='font-semibold'>{formatDate(product.createdAt)}</dd>
                </div>
              </dl>

              {isOwner && (
                <div className='mt-6 flex flex-wrap items-center gap-3'>
                  <button type='button' onClick={() => setRestocking(true)} className={`${PRIMARY_BUTTON_CLASS} sm:w-auto`}>
                    Restock
                  </button>
                  <Link to={editProductPath(product.id)} className={`${SECONDARY_BUTTON_CLASS} sm:w-auto`}>
                    Edit
                  </Link>
                  <div className='relative ml-auto'>
                    <button
                      type='button'
                      onClick={() => setMenuOpen((open) => !open)}
                      aria-haspopup='menu'
                      aria-expanded={menuOpen}
                      aria-label='More actions'
                      className='grid size-12 place-items-center rounded-lg border border-line bg-surface text-muted transition hover:bg-field hover:text-ink focus-visible:outline-2 focus-visible:outline-brand-900'
                    >
                      <EllipsisVerticalIcon aria-hidden className='size-6' />
                    </button>
                    {menuOpen && (
                      <>
                        <button type='button' aria-label='Close menu' onClick={() => setMenuOpen(false)} className='fixed inset-0 z-10 cursor-default' />
                        <div role='menu' className='absolute right-0 top-14 z-20 w-44 rounded-xl border border-line bg-surface p-1 shadow-lg'>
                          <button
                            type='button'
                            role='menuitem'
                            onClick={() => {
                              setMenuOpen(false);
                              setConfirmingDelete(true);
                            }}
                            className='min-h-11 w-full rounded-lg px-3 text-left font-semibold text-danger transition hover:bg-danger/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-900'
                          >
                            Delete
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {restocking && <RestockDialog product={product} onClose={() => setRestocking(false)} />}

          {confirmingDelete && (
            <Dialog title={`Delete ${product.name}?`} onClose={() => !isDeleting && setConfirmingDelete(false)}>
              <p className='mt-2 text-muted'>It won't be available to sell. Past sales keep their records.</p>
              <fieldset disabled={isDeleting} className='mt-6 flex flex-col gap-3'>
                <button
                  type='button'
                  onClick={() => remove(product.id, { onSuccess: () => navigate(PATHS.products, { replace: true }) })}
                  className='inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-danger px-6 font-semibold text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger disabled:cursor-not-allowed disabled:opacity-60'
                >
                  {isDeleting ? 'Deleting...' : 'Delete product'}
                </button>
                <button type='button' onClick={() => setConfirmingDelete(false)} className={SECONDARY_BUTTON_CLASS}>
                  Cancel
                </button>
              </fieldset>
            </Dialog>
          )}
        </>
      )}
    </main>
  );
}
