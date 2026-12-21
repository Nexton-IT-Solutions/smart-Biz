import { XMarkIcon } from '@heroicons/react/24/outline';
import { useEffect, type ReactNode } from 'react';

interface BottomSheetProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

// a sheet that slides up from the bottom of the screen (the cart on a phone)
export default function BottomSheet({ title, onClose, children }: BottomSheetProps) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }

    document.addEventListener('keydown', onKey);

    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className='fixed inset-0 z-50 lg:hidden' role='dialog' aria-modal='true' aria-label={title}>
      <button type='button' aria-label='Close' onClick={onClose} className='absolute inset-0 bg-ink/50' />
      <div className='absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col rounded-t-2xl bg-surface shadow-xl'>
        <div className='flex items-center justify-between px-5 pt-4'>
          <h2 className='text-lg font-extrabold'>{title}</h2>
          <button
            type='button'
            onClick={onClose}
            aria-label='Close'
            className='grid size-11 place-items-center rounded-lg text-muted transition hover:bg-notice hover:text-ink focus-visible:outline-2 focus-visible:outline-brand-900'
          >
            <XMarkIcon aria-hidden className='size-6' />
          </button>
        </div>
        <div className='min-h-0 flex-1 overflow-y-auto'>{children}</div>
      </div>
    </div>
  );
}
