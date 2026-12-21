import { CheckCircleIcon } from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';
import { LINK_CLASS } from '../../../components/ui/formStyles';
import { formatMoney } from '../../../lib/money';
import { PATHS } from '../../../routes/paths';
import type { Product } from '../../products/api';
import ProductImage from '../../products/components/ProductImage';
import StockLevel from '../../products/components/StockLevel';

// the products closest to running out, with a link to the full low-stock list
export default function LowStockList({ products }: { products: Product[] }) {
  const shown = products.slice(0, 5);

  return (
    <section aria-label='Low stock' className='rounded-2xl border border-line bg-surface p-5'>
      <div className='flex items-center justify-between gap-3'>
        <h2 className='font-extrabold'>Low stock</h2>
        {products.length > 0 && (
          <Link to={PATHS.lowStock} className={LINK_CLASS}>
            View all
          </Link>
        )}
      </div>

      {shown.length === 0 ? (
        <p className='mt-4 flex items-center gap-2 text-muted'>
          <CheckCircleIcon aria-hidden className='size-6 shrink-0 text-brand-700' />
          Nothing is low right now.
        </p>
      ) : (
        <ul className='mt-3 divide-y divide-line'>
          {shown.map((product) => (
            <li key={product.id} className='flex items-center gap-3 py-3'>
              <ProductImage src={product.imageUrl} className='size-12' />
              <div className='min-w-0 flex-1'>
                <p className='font-semibold wrap-anywhere'>{product.name}</p>
                <p className='text-sm text-muted'>{product.categoryName ?? 'No category'}</p>
              </div>
              <div className='shrink-0 text-right text-sm'>
                <StockLevel product={product} />
                <p className='mt-0.5 font-semibold'>{formatMoney(product.sellingPrice)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      {products.length > shown.length && <p className='mt-2 text-sm text-muted'>+ {products.length - shown.length} more below their minimum</p>}
    </section>
  );
}
