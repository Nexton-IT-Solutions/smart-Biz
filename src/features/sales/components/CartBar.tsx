import { ShoppingCartIcon } from '@heroicons/react/24/outline';
import { formatMoney } from '../../../lib/money';

interface CartBarProps {
  count: number;
  total: number;
  onOpen: () => void;
}

// the phone's sticky bottom bar: tap to expand the cart above the products
export default function CartBar({ count, total, onOpen }: CartBarProps) {
  if (count === 0) return null;

  return (
    <div className='fixed inset-x-0 bottom-0 z-40 p-3 pb-[max(env(safe-area-inset-bottom),0.75rem)] lg:hidden'>
      <button
        type='button'
        onClick={onOpen}
        className='flex h-14 w-full items-center justify-between rounded-xl bg-brand-900 px-5 font-bold text-white shadow-lg transition hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900'
      >
        <span className='inline-flex items-center gap-2'>
          <ShoppingCartIcon aria-hidden className='size-6' />
          View cart · {count} {count === 1 ? 'item' : 'items'}
        </span>
        <span>{formatMoney(total)}</span>
      </button>
    </div>
  );
}
