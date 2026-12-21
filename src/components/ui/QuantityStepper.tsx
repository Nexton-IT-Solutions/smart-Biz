import { MinusIcon, PlusIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';

interface QuantityStepperProps {
  value: number;
  onChange: (next: number) => void;
  // the product or line the quantity belongs to, for screen readers
  label: string;
  min?: number;
  max?: number;
  disabled?: boolean;
  compact?: boolean;
  // tap the number to type it (cart lines); otherwise it is just a label
  editable?: boolean;
  // tapped + while already at max, instead of silently doing nothing
  onExceed?: () => void;
}

// minus / value / plus control, reused by the sell grid cards and cart lines
export default function QuantityStepper({ value, onChange, label, min = 0, max, disabled = false, compact = false, editable = false, onExceed }: QuantityStepperProps) {
  // the text being typed; null when not editing
  const [draft, setDraft] = useState<string | null>(null);

  const atMax = max !== undefined && value >= max;
  const buttonClass = `grid shrink-0 place-items-center text-ink transition hover:bg-field focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-900 disabled:cursor-not-allowed disabled:opacity-40 ${
    compact ? 'size-9' : 'size-11'
  }`;

  function commitDraft() {
    if (draft === null) return;

    const parsed = Number.parseInt(draft.replace(/\D/g, ''), 10);
    setDraft(null);
    if (Number.isNaN(parsed)) return;

    if (max !== undefined && parsed > max) onExceed?.();
    onChange(Math.max(min, max !== undefined ? Math.min(parsed, max) : parsed));
  }

  return (
    <div className={`inline-flex items-center overflow-hidden rounded-lg border border-line bg-surface shadow-sm ${compact ? 'h-9' : 'h-11'}`}>
      <button
        type='button'
        disabled={disabled || value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        aria-label={`Decrease quantity of ${label}`}
        className={buttonClass}
      >
        <MinusIcon aria-hidden className='size-4' />
      </button>

      {draft !== null ? (
        <input
          autoFocus
          value={draft}
          disabled={disabled}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commitDraft}
          onKeyDown={(event) => {
            if (event.key === 'Enter') commitDraft();
            if (event.key === 'Escape') setDraft(null);
          }}
          onFocus={(event) => event.target.select()}
          inputMode='numeric'
          aria-label={`Type the quantity of ${label}`}
          className={`min-w-0 bg-transparent text-center font-semibold outline-none ${compact ? 'w-10 text-sm' : 'w-12'}`}
        />
      ) : editable ? (
        <button
          type='button'
          disabled={disabled}
          onClick={() => setDraft(String(value))}
          aria-label={`Quantity of ${label}: ${value}. Tap to type a new quantity`}
          className={`font-semibold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-900 ${compact ? 'w-10 text-sm' : 'w-12'}`}
        >
          {value}
        </button>
      ) : (
        <span aria-live='polite' aria-label={`Quantity of ${label}`} className={`text-center font-semibold ${compact ? 'w-8 text-sm' : 'w-10'}`}>
          {value}
        </span>
      )}

      <button
        type='button'
        disabled={disabled || (atMax && !onExceed)}
        onClick={() => {
          if (atMax) onExceed?.();
          else onChange(max !== undefined ? Math.min(max, value + 1) : value + 1);
        }}
        aria-label={`Increase quantity of ${label}`}
        className={`${buttonClass} bg-brand-900 text-white hover:bg-brand-700`}
      >
        <PlusIcon aria-hidden className='size-4' />
      </button>
    </div>
  );
}
