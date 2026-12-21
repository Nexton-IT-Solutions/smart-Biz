import { CheckIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import QuantityStepper from '../../../components/ui/QuantityStepper';
import { formatMoney } from '../../../lib/money';
import type { Product } from '../../products/api';

// "Coca-Cola 50cl" -> "CC", used on the tile when a product has no picture
function initialsOf(name: string) {
  return name
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}

interface ProductCardProps {
  product: Product;
  // how many of this product are already in the cart (0 when none)
  quantity: number;
  onAdd: (product: Product) => void;
  onQuantityChange: (product: Product, quantity: number) => void;
}

export default function ProductCard({ product, quantity, onAdd, onQuantityChange }: ProductCardProps) {
  const outOfStock = product.quantity === 0;
  const lowStock = !outOfStock && product.minStockThreshold !== null && product.quantity <= product.minStockThreshold;
  const selected = quantity > 0;

  const tile = product.imageUrl ? (
    <img src={product.imageUrl} alt='' className={`h-24 w-full rounded-xl object-cover ${outOfStock ? 'grayscale' : ''}`} />
  ) : (
    <span
      aria-hidden
      className={`grid h-24 place-items-center rounded-xl bg-notice text-2xl font-extrabold text-brand-900 ${outOfStock ? 'grayscale' : ''}`}
    >
      {initialsOf(product.name)}
    </span>
  );

  return (
    <article
      className={`flex flex-col rounded-2xl border bg-surface p-3 transition ${
        selected ? 'border-brand-700 ring-1 ring-brand-700' : 'border-line'
      } ${outOfStock ? 'opacity-60' : ''}`}
    >
      <div className='relative'>
        <button
          type='button'
          disabled={outOfStock}
          onClick={() => onAdd(product)}
          aria-label={outOfStock ? `${product.name} is out of stock` : `Add ${product.name} to the cart`}
          className='block w-full text-left focus-visible:outline-2 focus-visible:outline-brand-900 disabled:cursor-not-allowed'
        >
          {tile}
        </button>

        {selected && (
          <div className='absolute bottom-2 right-2'>
            <QuantityStepper
              compact
              label={product.name}
              value={quantity}
              max={product.quantity}
              onExceed={() => toast(`Only ${product.quantity} in stock`)}
              onChange={(next) => onQuantityChange(product, next)}
            />
          </div>
        )}
      </div>

      <div className='mt-3 flex min-h-16 flex-col'>
        <p className='font-semibold leading-snug wrap-anywhere line-clamp-2'>{product.name}</p>
        <p className='mt-1 font-bold text-brand-700'>{formatMoney(product.sellingPrice)}</p>
      </div>

      <div className='mt-2'>
        {outOfStock ? (
          <span className='inline-block rounded-full bg-danger/10 px-2 py-0.5 text-xs font-semibold text-danger'>Out of stock</span>
        ) : lowStock ? (
          <span className='inline-block rounded-full bg-warn/10 px-2 py-0.5 text-xs font-semibold text-warn'>Only {product.quantity} left</span>
        ) : (
          <span className='inline-flex items-center gap-1 rounded-full bg-brand-400/15 px-2 py-0.5 text-xs font-semibold text-brand-700'>
            <CheckIcon aria-hidden className='size-3.5' /> {product.quantity} in stock
          </span>
        )}
      </div>
    </article>
  );
}
