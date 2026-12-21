import { Link } from 'react-router-dom';
import { formatMoney } from '../../../lib/money';
import { productDetailPath } from '../../../routes/paths';
import type { Product } from '../api';
import ProductImage from './ProductImage';
import StockPill from './StockPill';

interface ProductListProps {
  products: Product[];
  emptyMessage: string;
}

// tappable rows: thumbnail, name, category, selling price and the stock pill
export default function ProductList({ products, emptyMessage }: ProductListProps) {
  if (products.length === 0) {
    return <p className='mt-4 rounded-2xl border border-dashed border-line bg-surface p-8 text-center text-muted'>{emptyMessage}</p>;
  }

  return (
    <ul className='mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface'>
      {products.map((product) => (
        <li key={product.id}>
          <Link
            to={productDetailPath(product.id)}
            aria-label={`View ${product.name}`}
            className='flex min-h-20 items-center gap-3 px-4 py-3 transition hover:bg-field focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-900'
          >
            <ProductImage src={product.imageUrl} className='size-14' />
            <div className='min-w-0 flex-1'>
              <p className='font-semibold wrap-anywhere line-clamp-2'>{product.name}</p>
              <p className='mt-0.5 text-sm text-muted'>{product.categoryName ?? 'No category'}</p>
            </div>
            <div className='flex shrink-0 flex-col items-end gap-1.5'>
              <span className='font-bold whitespace-nowrap'>{formatMoney(product.sellingPrice)}</span>
              <StockPill product={product} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
