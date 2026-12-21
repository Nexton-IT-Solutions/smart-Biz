import type { Product } from '../api';

// the stock count as a coloured pill: green normal, amber low, red at zero
export default function StockPill({ product }: { product: Product }) {
  if (!product.active) {
    return <span className='inline-block rounded-full bg-notice px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-muted'>Inactive</span>;
  }

  if (product.quantity === 0) {
    return <span className='inline-block rounded-full bg-danger/10 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-danger'>0 in stock</span>;
  }

  if (product.minStockThreshold !== null && product.quantity < product.minStockThreshold) {
    return <span className='inline-block rounded-full bg-warn/10 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-warn'>{product.quantity} in stock</span>;
  }

  return (
    <span className='inline-block rounded-full bg-brand-400/15 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-brand-700'>{product.quantity} in stock</span>
  );
}
