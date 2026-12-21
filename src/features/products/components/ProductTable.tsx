import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import Dialog from '../../../components/ui/Dialog';
import { LINK_CLASS, SECONDARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { formatMoney } from '../../../lib/money';
import { editProductPath, productDetailPath } from '../../../routes/paths';
import type { Product } from '../api';
import { useDeleteProduct } from '../hooks';
import ProductImage from './ProductImage';
import RestockDialog from './RestockDialog';

interface ProductTableProps {
  products: Product[];
  isOwner: boolean;
  // shown instead of the rows; the dialogs stay open if the list empties under them
  empty: ReactNode;
}

function statusOf(product: Product) {
  if (!product.active) return { label: 'Inactive', className: 'bg-notice text-muted', barClassName: 'bg-faint' };
  if (product.quantity === 0) return { label: 'Out of Stock', className: 'bg-danger/10 text-danger', barClassName: 'bg-danger' };
  if (product.minStockThreshold !== null && product.quantity < product.minStockThreshold)
    return { label: 'Low Stock', className: 'bg-warn/10 text-warn', barClassName: 'bg-warn' };

  return { label: 'Active', className: 'bg-brand-400/15 text-brand-700', barClassName: 'bg-brand-400' };
}

const thClass = 'px-5 py-3.5 font-semibold';

export default function ProductTable({ products, isOwner, empty }: ProductTableProps) {
  const [restocking, setRestocking] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const { remove, isLoading: isDeleting } = useDeleteProduct();

  // the stock bar is relative to the fullest product in the list
  const maxQuantity = Math.max(1, ...products.map((product) => product.quantity));

  return (
    <>
      {products.length === 0 ? (
        <div className='mt-6 rounded-2xl border border-dashed border-line bg-surface p-8 text-center text-muted'>{empty}</div>
      ) : (
        <div className='mt-5 overflow-x-auto rounded-2xl border border-line bg-surface'>
          <table className='w-full min-w-[760px] text-left text-sm'>
            <thead>
              <tr className='border-b border-line bg-field text-xs uppercase tracking-wide text-muted'>
                <th scope='col' className={thClass}>
                  Product
                </th>
                <th scope='col' className={thClass}>
                  Category
                </th>
                <th scope='col' className={thClass}>
                  Price
                </th>
                {isOwner && (
                  <th scope='col' className={thClass}>
                    Cost
                  </th>
                )}
                <th scope='col' className={thClass}>
                  Stock
                </th>
                <th scope='col' className={thClass}>
                  Status
                </th>
                {isOwner && (
                  <th scope='col' className={thClass}>
                    <span className='sr-only'>Actions</span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody className='divide-y divide-line'>
              {products.map((product) => {
                const status = statusOf(product);

                return (
                  <tr key={product.id} className='transition hover:bg-field/60'>
                    <td className='px-5 py-4'>
                      <div className='flex items-center gap-3'>
                        <ProductImage src={product.imageUrl} className='size-11' />
                        <div className='min-w-0'>
                          <p className='font-semibold wrap-anywhere'>
                            <Link to={productDetailPath(product.id)} className='underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-brand-900'>
                              {product.name}
                            </Link>
                          </p>
                          <p className='text-xs text-muted'>
                            {product.minStockThreshold !== null ? `Minimum ${product.minStockThreshold}` : 'No minimum stock'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className='px-5 py-4'>
                      <span className='inline-block rounded-full bg-notice px-2.5 py-1 text-xs font-medium whitespace-nowrap text-muted'>
                        {product.categoryName ?? 'No category'}
                      </span>
                    </td>
                    <td className='px-5 py-4 font-bold whitespace-nowrap'>{formatMoney(product.sellingPrice)}</td>
                    {isOwner && <td className='px-5 py-4 whitespace-nowrap text-muted'>{formatMoney(product.purchasePrice)}</td>}
                    <td className='px-5 py-4'>
                      <div className='flex items-center gap-3'>
                        <span aria-hidden className='h-1.5 w-20 shrink-0 overflow-hidden rounded-full bg-line'>
                          <span
                            className={`block h-full rounded-full ${status.barClassName}`}
                            style={{ width: `${Math.max(product.quantity > 0 ? 4 : 0, Math.round((product.quantity / maxQuantity) * 100))}%` }}
                          />
                        </span>
                        <span className='font-semibold'>{product.quantity}</span>
                      </div>
                    </td>
                    <td className='px-5 py-4'>
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${status.className}`}>
                        <span aria-hidden className='size-1.5 rounded-full bg-current' />
                        {status.label}
                      </span>
                    </td>
                    {isOwner && (
                      <td className='px-5 py-4'>
                        <div className='flex gap-3 whitespace-nowrap'>
                          <button type='button' onClick={() => setRestocking(product)} className={`min-h-11 ${LINK_CLASS}`}>
                            Restock
                          </button>
                          <Link to={editProductPath(product.id)} className={`inline-flex min-h-11 items-center ${LINK_CLASS}`}>
                            Edit
                          </Link>
                          <button type='button' onClick={() => setDeleting(product)} className='min-h-11 font-semibold text-danger hover:underline'>
                            Delete
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {restocking && <RestockDialog product={restocking} onClose={() => setRestocking(null)} />}

      {deleting && (
        <Dialog title={`Delete ${deleting.name}?`} onClose={() => !isDeleting && setDeleting(null)}>
          <p className='mt-2 text-muted'>It won't be available to sell. Past sales keep their records.</p>
          <fieldset disabled={isDeleting} className='mt-6 flex flex-col gap-3'>
            <button
              type='button'
              onClick={() => remove(deleting.id, { onSettled: () => setDeleting(null) })}
              className='inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-danger px-6 font-semibold text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger disabled:cursor-not-allowed disabled:opacity-60'
            >
              {isDeleting ? 'Deleting...' : 'Delete product'}
            </button>
            <button type='button' onClick={() => setDeleting(null)} className={SECONDARY_BUTTON_CLASS}>
              Cancel
            </button>
          </fieldset>
        </Dialog>
      )}
    </>
  );
}
