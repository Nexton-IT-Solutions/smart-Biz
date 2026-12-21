import { XMarkIcon } from '@heroicons/react/24/outline';
import { useEffect, useState } from 'react';
import { SECONDARY_BUTTON_CLASS } from '../../../components/ui/formStyles';

interface VoidSaleSheetProps {
  // a reason is required and capped, so the sheet says how much room is left
  isVoiding: boolean;
  error?: string | null;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}

const MAX_REASON_LENGTH = 500;

// the owner's way back out of a sale: a reason is required, then it is final
export default function VoidSaleSheet({ isVoiding, error, onConfirm, onClose }: VoidSaleSheetProps) {
  const [reason, setReason] = useState('');

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isVoiding) onClose();
    }

    document.addEventListener('keydown', onKey);

    return () => document.removeEventListener('keydown', onKey);
  }, [isVoiding, onClose]);

  const trimmed = reason.trim();

  return (
    <div className='fixed inset-0 z-50 flex items-end justify-center sm:items-center' role='dialog' aria-modal='true' aria-label='Void this sale'>
      <button type='button' aria-label='Close' disabled={isVoiding} onClick={onClose} className='absolute inset-0 bg-ink/50 disabled:cursor-not-allowed' />
      <div className='relative max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-surface p-5 shadow-xl sm:max-w-md sm:rounded-2xl'>
        <div className='flex items-start justify-between gap-3'>
          <h2 className='text-lg font-extrabold'>Void this sale?</h2>
          <button
            type='button'
            disabled={isVoiding}
            onClick={onClose}
            aria-label='Close'
            className='grid size-11 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-notice hover:text-ink focus-visible:outline-2 focus-visible:outline-brand-900 disabled:opacity-50'
          >
            <XMarkIcon aria-hidden className='size-6' />
          </button>
        </div>

        <p className='mt-2 text-muted'>Stock will be returned and any credit balance reversed. This can't be undone.</p>

        <label htmlFor='void-reason' className='mt-5 block text-[12.5px] font-semibold text-muted'>
          Reason
        </label>
        <textarea
          id='void-reason'
          autoFocus
          value={reason}
          maxLength={MAX_REASON_LENGTH}
          rows={4}
          onChange={(event) => setReason(event.target.value)}
          placeholder='Why is this sale being voided?'
          aria-describedby='void-reason-count'
          className='mt-2 w-full min-w-0 resize-none rounded-lg border border-line bg-field px-4 py-3 text-[15px] text-ink outline-none transition placeholder:text-faint focus:border-brand-900 focus:ring-4 focus:ring-brand-400/25'
        />
        <p id='void-reason-count' className='mt-1 text-right text-xs text-faint'>
          {reason.length}/{MAX_REASON_LENGTH}
        </p>

        {error && (
          <p role='alert' className='mt-2 text-sm text-danger'>
            {error}
          </p>
        )}

        <button
          type='button'
          disabled={trimmed === '' || isVoiding}
          onClick={() => onConfirm(trimmed)}
          className='mt-5 inline-flex h-14 w-full items-center justify-center rounded-lg bg-danger px-6 text-lg font-semibold text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger disabled:cursor-not-allowed disabled:opacity-60'
        >
          {isVoiding ? 'Voiding...' : 'Void sale'}
        </button>
        <button type='button' disabled={isVoiding} onClick={onClose} className={`${SECONDARY_BUTTON_CLASS} mt-3`}>
          Keep sale
        </button>
      </div>
    </div>
  );
}
