import type { ComponentProps } from 'react';
import { sanitizeAmountInput } from '../../lib/money';
import { LABEL_CLASS } from '../ui/formStyles';
import FieldError from './FieldError';

interface MoneyFieldProps extends Omit<ComponentProps<'input'>, 'type'> {
  id: string;
  label: string;
  error?: string;
  helper?: string;
}

const CONTROL_WITH_PREFIX =
  'h-12 w-full min-w-0 rounded-lg border border-line bg-field pl-14 pr-4 text-[15px] text-ink outline-none transition placeholder:text-faint focus:border-brand-900 focus:ring-4 focus:ring-brand-400/25 disabled:opacity-60 aria-invalid:border-danger';

// a cedi amount: GH₵ prefix, numeric keypad, and anything that is not
// digits with at most two decimals is refused as it is typed
export default function MoneyField({ id, label, error, helper, onChange, ...inputProps }: MoneyFieldProps) {
  const errorId = `${id}-error`;
  const helperId = helper ? `${id}-helper` : undefined;

  return (
    <div className='min-w-0'>
      <label htmlFor={id} className={LABEL_CLASS}>
        {label}
      </label>
      <div className='relative mt-2'>
        <span aria-hidden className='pointer-events-none absolute left-4 top-3.5 font-semibold text-faint'>
          GH₵
        </span>
        <input
          id={id}
          type='text'
          inputMode='decimal'
          onChange={(event) => {
            event.target.value = sanitizeAmountInput(event.target.value);
            onChange?.(event);
          }}
          className={CONTROL_WITH_PREFIX}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${helperId ?? ''} ${error ? errorId : ''}`.trim() || undefined}
          {...inputProps}
        />
      </div>
      {helper && (
        <p id={helperId} className='mt-1.5 text-xs text-muted'>
          {helper}
        </p>
      )}
      <FieldError id={errorId} message={error} />
    </div>
  );
}
