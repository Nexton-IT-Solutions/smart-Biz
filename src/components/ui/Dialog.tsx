import { XMarkIcon } from '@heroicons/react/24/outline';
import { useEffect, useRef, type ReactNode } from 'react';

// the browser's own dialog: it traps focus and closes on Escape
export default function Dialog({
  title,
  onClose,
  children,
  showCloseButton = false,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  showCloseButton?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
      }}
      className='relative m-auto w-[min(28rem,calc(100%-2rem))] rounded-xl border border-line bg-surface p-6 text-ink backdrop:bg-ink/50'
    >
      <h2 className='pr-10 text-xl font-extrabold wrap-anywhere'>{title}</h2>
      {showCloseButton && (
        <button
          type='button'
          onClick={onClose}
          aria-label='Close dialog'
          className='absolute right-4 top-4 grid size-9 place-items-center rounded-lg text-muted transition hover:bg-notice hover:text-ink focus-visible:outline-2 focus-visible:outline-brand-900'
        >
          <XMarkIcon aria-hidden className='size-5' />
        </button>
      )}
      {children}
    </dialog>
  );
}
