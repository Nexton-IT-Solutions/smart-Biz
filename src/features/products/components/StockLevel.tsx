import type { Product } from '../api';
import LowStockBadge from './LowStockBadge';

export default function StockLevel({ product }: { product: Product }) {
  const isLow = product.minStockThreshold !== null && product.quantity < product.minStockThreshold;

  return (
    <span className='flex flex-wrap items-center gap-2'>
      <span>{product.quantity} in stock</span>
      {isLow && <LowStockBadge />}
    </span>
  );
}
