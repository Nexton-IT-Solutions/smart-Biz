import { useState } from 'react';
import Dialog from '../../../components/ui/Dialog';
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { formatMoney, sanitizeAmountInput } from '../../../lib/money';
import { calculateDiscount, type CartDiscount, type DiscountMode } from '../cart';

interface DiscountSheetProps {
  subtotal: number;
  initial: CartDiscount | null;
  onApply: (discount: CartDiscount | null) => void;
  onClose: () => void;
}

const MODES: { value: DiscountMode; label: string }[] = [
  { value: 'FIXED', label: 'Amount (GH₵)' },
  { value: 'PERCENT', label: 'Percent (%)' },
];

// the owner's discount for this sale; the figures here are a live preview,
// the server works out the final amounts
export default function DiscountSheet({ subtotal, initial, onApply, onClose }: DiscountSheetProps) {
  const [mode, setMode] = useState<DiscountMode>(initial?.mode ?? 'FIXED');
  const [value, setValue] = useState(initial ? String(initial.value) : '');

  const parsed = Number(value);
  const entered = value.trim() !== '' && Number.isFinite(parsed) ? parsed : null;
  const error =
    entered === null
      ? 'Enter an amount'
      : entered < 0
        ? 'Discount cannot be below zero'
        : mode === 'PERCENT' && entered > 100
          ? 'Percent must be between 0 and 100'
          : mode === 'FIXED' && entered > subtotal
            ? 'Discount cannot be more than the subtotal'
            : null;

  const discount = entered !== null && !error ? calculateDiscount(subtotal, { mode, value: entered }) : 0;

  return (
    <Dialog title='Discount' onClose={onClose}>
      <div role='group' aria-label='Discount type' className='mt-4 grid grid-cols-2 rounded-lg border border-line bg-field p-1'>
        {MODES.map((option) => (
          <button
            key={option.value}
            type='button'
            aria-pressed={mode === option.value}
            onClick={() => setMode(option.value)}
            className={`min-h-11 rounded-md px-3 font-semibold transition focus-visible:outline-2 focus-visible:outline-brand-900 ${
              mode === option.value ? 'bg-brand-900 text-white' : 'text-muted hover:text-ink'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <label htmlFor='discount-value' className='mt-5 block text-sm font-semibold text-muted'>
        {mode === 'PERCENT' ? 'Percent (%)' : 'Amount (GH₵)'}
      </label>
      <input
        id='discount-value'
        type='number'
        min='0'
        max={mode === 'PERCENT' ? '100' : undefined}
        step='any'
        inputMode='decimal'
        autoFocus
        value={value}
        onChange={(event) => setValue(sanitizeAmountInput(event.target.value))}
        placeholder='0'
        aria-invalid={error ? true : undefined}
        className='mt-2 h-12 w-full min-w-0 rounded-lg border border-line bg-field px-4 text-[15px] text-ink outline-none transition placeholder:text-faint focus:border-brand-900 focus:ring-4 focus:ring-brand-400/25 aria-invalid:border-danger'
      />
      {error && <p className='mt-2 text-sm text-danger'>{error}</p>}

      <dl className='mt-5 space-y-2 text-sm'>
        <div className='flex items-center justify-between text-muted'>
          <dt>Subtotal</dt>
          <dd>{formatMoney(subtotal)}</dd>
        </div>
        <div className='flex items-center justify-between text-muted'>
          <dt>Discount</dt>
          <dd>−{formatMoney(discount)}</dd>
        </div>
        <div className='flex items-center justify-between border-t border-line pt-2 text-base font-extrabold text-brand-900'>
          <dt>New total</dt>
          <dd>{formatMoney(subtotal - discount)}</dd>
        </div>
      </dl>

      <div className='mt-6 flex flex-col gap-3'>
        <button type='button' disabled={!!error} onClick={() => entered !== null && onApply({ mode, value: entered })} className={PRIMARY_BUTTON_CLASS}>
          Apply discount
        </button>
        {initial && (
          <button type='button' onClick={() => onApply(null)} className={SECONDARY_BUTTON_CLASS}>
            Remove discount
          </button>
        )}
        <button type='button' onClick={onClose} className={SECONDARY_BUTTON_CLASS}>
          Cancel
        </button>
      </div>
    </Dialog>
  );
}
