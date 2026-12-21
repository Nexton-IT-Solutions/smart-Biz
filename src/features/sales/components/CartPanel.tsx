import { ShoppingCartIcon, TagIcon, TrashIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import Dialog from '../../../components/ui/Dialog';
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { formatMoney } from '../../../lib/money';
import { calculateDiscount, cartCount, cartSubtotal, type CartDiscount, type CartLine } from '../cart';
import CartLineItem from './CartLineItem';
import DiscountSheet from './DiscountSheet';

interface CartPanelProps {
  lines: CartLine[];
  discount: CartDiscount | null;
  onDiscountChange: (discount: CartDiscount | null) => void;
  canDiscount: boolean;
  onClear: () => void;
  onQuantityChange: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
  onCharge: () => void;
  // selling offline is not supported: the charge button says so and waits,
  // and the cart (with its transactionId) is kept for the reconnect
  offline?: boolean;
}

// the cart's contents: the right-hand panel on desktop, the phone's bottom sheet otherwise
export default function CartPanel({ lines, discount, onDiscountChange, canDiscount, onClear, onQuantityChange, onRemove, onCharge, offline = false }: CartPanelProps) {
  const [discountOpen, setDiscountOpen] = useState(false);
  const [confirmingClear, setConfirmingClear] = useState(false);

  const count = cartCount(lines);
  const subtotal = cartSubtotal(lines);
  const discountAmountValue = calculateDiscount(subtotal, canDiscount ? discount : null);
  const total = subtotal - discountAmountValue;

  return (
    <div className='flex h-full min-h-0 flex-col'>
      <div className='flex items-center justify-between px-5 pt-5'>
        <h2 className='font-extrabold'>
          Cart <span className='ml-1 text-sm font-semibold text-muted'>· {count} {count === 1 ? 'item' : 'items'}</span>
        </h2>
        <button
          type='button'
          disabled={lines.length === 0}
          onClick={() => setConfirmingClear(true)}
          className='inline-flex min-h-11 items-center gap-1.5 font-semibold text-danger transition hover:underline disabled:cursor-not-allowed disabled:opacity-50 disabled:no-underline'
        >
          <TrashIcon aria-hidden className='size-5' /> Clear
        </button>
      </div>

      {lines.length === 0 ? (
        <div className='shrink-0 px-5 py-10 text-center text-muted'>
          <ShoppingCartIcon aria-hidden className='mx-auto size-10 text-faint' />
          <p className='mt-3'>No items yet.</p>
          <p className='mt-1 text-sm'>Tap a product to add it to the cart.</p>
        </div>
      ) : (
        <ul className='min-h-0 flex-1 overflow-y-auto px-5'>
          {lines.map((line) => (
            <CartLineItem key={line.product.id} line={line} onQuantityChange={onQuantityChange} onRemove={onRemove} />
          ))}
        </ul>
      )}

      <div className='mt-auto shrink-0 px-5 pb-5 pt-4'>
        <div className='flex items-center justify-between text-sm text-muted'>
          <span>Subtotal</span>
          <span>{formatMoney(subtotal)}</span>
        </div>

        {canDiscount &&
          (discountAmountValue > 0 ? (
            <div className='mt-2 flex items-center justify-between text-sm text-muted'>
              <span>Discount{discount ? ` (${discount.mode === 'PERCENT' ? `${discount.value}%` : formatMoney(discount.value)})` : ''}</span>
              <span className='flex items-center gap-2'>
                −{formatMoney(discountAmountValue)}
                <button
                  type='button'
                  onClick={() => onDiscountChange(null)}
                  aria-label='Remove discount'
                  className='font-semibold text-brand-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-brand-900'
                >
                  Remove
                </button>
              </span>
            </div>
          ) : (
            <button
              type='button'
              disabled={lines.length === 0}
              onClick={() => setDiscountOpen(true)}
              className='mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-notice px-4 text-sm font-semibold text-brand-700 transition hover:bg-brand-400/20 focus-visible:outline-2 focus-visible:outline-brand-900 disabled:cursor-not-allowed disabled:opacity-50'
            >
              <TagIcon aria-hidden className='size-4' /> Add discount
            </button>
          ))}

        <div className='mt-4 flex items-center justify-between border-t border-line pt-4'>
          <span className='font-semibold'>Total</span>
          <span className='text-2xl font-extrabold text-brand-700'>{formatMoney(total)}</span>
        </div>

        <button type='button' disabled={lines.length === 0 || offline} onClick={onCharge} className={`${PRIMARY_BUTTON_CLASS} mt-4 h-14 text-lg`}>
          {offline ? 'No connection' : <>Charge {formatMoney(total)}</>}
        </button>
      </div>

      {discountOpen && canDiscount && (
        <DiscountSheet
          subtotal={subtotal}
          initial={discount}
          onClose={() => setDiscountOpen(false)}
          onApply={(next) => {
            onDiscountChange(next);
            setDiscountOpen(false);
          }}
        />
      )}

      {confirmingClear && (
        <Dialog title='Clear the cart?' onClose={() => setConfirmingClear(false)}>
          <p className='mt-2 text-muted'>Everything in the cart will be removed. This cannot be undone.</p>
          <div className='mt-6 flex flex-col gap-3'>
            <button
              type='button'
              onClick={() => {
                setConfirmingClear(false);
                onClear();
              }}
              className={PRIMARY_BUTTON_CLASS}
            >
              Clear cart
            </button>
            <button type='button' onClick={() => setConfirmingClear(false)} className={SECONDARY_BUTTON_CLASS}>
              Keep cart
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
