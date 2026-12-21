import { TrashIcon } from '@heroicons/react/24/outline';
import { useRef } from 'react';
import toast from 'react-hot-toast';
import QuantityStepper from '../../../components/ui/QuantityStepper';
import { formatMoney, totalCost } from '../../../lib/money';
import { MAX_LINE_QUANTITY, type CartLine } from '../cart';

interface CartLineItemProps {
  line: CartLine;
  onQuantityChange: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
}

export default function CartLineItem({ line, onQuantityChange, onRemove }: CartLineItemProps) {
  const { product, quantity } = line;
  const touchStartX = useRef<number | null>(null);

  // a swipe to the left takes the line out, like the trash does
  function onTouchEnd(event: React.TouchEvent) {
    if (touchStartX.current !== null && touchStartX.current - event.changedTouches[0].clientX > 60) onRemove(product.id);
    touchStartX.current = null;
  }

  return (
    <li
      className='flex items-start gap-3 border-b border-line py-4'
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0].clientX;
      }}
      onTouchEnd={onTouchEnd}
    >
      <div className='min-w-0 flex-1'>
        <p className='font-semibold wrap-anywhere'>{product.name}</p>
        <p className='mt-0.5 text-sm text-muted'>{formatMoney(product.sellingPrice)} each</p>
        <div className='mt-2'>
          <QuantityStepper
            compact
            editable
            label={product.name}
            value={quantity}
            min={1}
            max={Math.min(product.quantity, MAX_LINE_QUANTITY)}
            onExceed={() => toast(`Only ${product.quantity} in stock`)}
            onChange={(next) => onQuantityChange(product.id, next)}
          />
        </div>
      </div>
      <div className='flex flex-col items-end gap-1'>
        <button
          type='button'
          onClick={() => onRemove(product.id)}
          aria-label={`Remove ${product.name} from the cart`}
          className='grid size-9 place-items-center rounded-lg text-danger transition hover:bg-danger/10 focus-visible:outline-2 focus-visible:outline-brand-900'
        >
          <TrashIcon aria-hidden className='size-5' />
        </button>
        <p className='font-semibold'>{formatMoney(totalCost(product.sellingPrice, quantity))}</p>
      </div>
    </li>
  );
}
