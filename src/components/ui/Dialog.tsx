import { useEffect, useRef, type ReactNode } from 'react';

// the browser's own dialog: it traps focus and closes on Escape
export default function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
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
      className='m-auto w-[min(28rem,calc(100%-2rem))] rounded-xl border border-line bg-surface p-6 text-ink backdrop:bg-ink/50'
    >
      <h2 className='text-xl font-extrabold wrap-anywhere'>{title}</h2>
      {children}
    </dialog>
  );
}
