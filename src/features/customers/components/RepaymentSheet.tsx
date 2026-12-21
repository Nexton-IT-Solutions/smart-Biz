import { XMarkIcon } from '@heroicons/react/24/outline';
import { useEffect, useState } from 'react';
import MoneyField from '../../../components/form/MoneyField';
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { formatMoney } from '../../../lib/money';
import type { Customer, RepaymentMethod } from '../api';
import { useRecordRepayment } from '../hooks';

interface RepaymentSheetProps {
  customer: Customer;
  onClose: () => void;
}

const METHODS: { value: RepaymentMethod; label: string }[] = [
  { value: 'CASH', label: 'Cash' },
  { value: 'MOBILE_MONEY', label: 'Mobile Money' },
];

// one payment against what a customer owes; created once per sheet opening,
// so a retry after a dropped connection reuses the same transactionId
export default function RepaymentSheet({ customer, onClose }: RepaymentSheetProps) {
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<RepaymentMethod>('CASH');
  const [transactionId] = useState(() => crypto.randomUUID());
  const { record, isRecording, error } = useRecordRepayment(customer.id);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isRecording) onClose();
    }

    document.addEventListener('keydown', onKey);

    return () => document.removeEventListener('keydown', onKey);
  }, [isRecording, onClose]);

  const parsed = Number(amount);
  const entered = amount.trim() !== '' && Number.isFinite(parsed);
  const amountError = !entered
    ? null
    : parsed < 0.01
      ? 'Enter an amount of at least GH₵ 0.01'
      : parsed > customer.balance
        ? `That's more than they owe (${formatMoney(customer.balance)})`
        : null;

  const balanceAfter = entered && !amountError ? customer.balance - parsed : null;

  function confirm() {
    if (!entered || amountError) return;

    record({ amount: parsed, method, transactionId }, { onSuccess: onClose });
  }

  return (
    <div className='fixed inset-0 z-50 flex items-end justify-center sm:items-center' role='dialog' aria-modal='true' aria-label='Record repayment'>
      <button type='button' aria-label='Close' disabled={isRecording} onClick={onClose} className='absolute inset-0 bg-ink/50 disabled:cursor-not-allowed' />
      <div className='relative max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-surface p-5 shadow-xl sm:max-w-md sm:rounded-2xl'>
        <div className='flex items-start justify-between gap-3'>
          <div>
            <h2 className='text-lg font-extrabold'>Record repayment</h2>
            <p className='mt-1 text-muted'>
              {customer.name} owes <strong className='text-danger'>{formatMoney(customer.balance)}</strong>
            </p>
          </div>
          <button
            type='button'
            disabled={isRecording}
            onClick={onClose}
            aria-label='Close'
            className='grid size-11 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-notice hover:text-ink focus-visible:outline-2 focus-visible:outline-brand-900 disabled:opacity-50'
          >
            <XMarkIcon aria-hidden className='size-6' />
          </button>
        </div>

        <div className='mt-5'>
          <MoneyField id='repaymentAmount' label='Amount' placeholder='0.00' error={amountError ?? undefined} {...{ value: amount, onChange: (event: React.ChangeEvent<HTMLInputElement>) => setAmount(event.target.value) }} />
          <button
            type='button'
            onClick={() => setAmount(String(customer.balance))}
            className='mt-2 inline-flex min-h-10 items-center rounded-full bg-notice px-4 text-sm font-semibold text-brand-700 transition hover:bg-brand-400/20 focus-visible:outline-2 focus-visible:outline-brand-900'
          >
            Pay full amount
          </button>
        </div>

        <div role='group' aria-label='Payment method' className='mt-5 grid grid-cols-2 rounded-lg border border-line bg-field p-1'>
          {METHODS.map((option) => (
            <button
              key={option.value}
              type='button'
              aria-pressed={method === option.value}
              onClick={() => setMethod(option.value)}
              className={`min-h-11 rounded-md px-3 font-semibold transition focus-visible:outline-2 focus-visible:outline-brand-900 ${
                method === option.value ? 'bg-brand-900 text-white' : 'text-muted hover:text-ink'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <p className='mt-4 rounded-lg bg-notice px-4 py-3'>
          Balance after: <strong>{balanceAfter === null ? '—' : formatMoney(balanceAfter)}</strong>
        </p>

        {error && (
          <p role='alert' className='mt-3 text-sm text-danger'>
            {error.message}
          </p>
        )}

        <button type='button' disabled={!entered || !!amountError || isRecording} onClick={confirm} className={`${PRIMARY_BUTTON_CLASS} mt-5 h-14 text-lg`}>
          {isRecording ? 'Recording...' : entered ? `Record ${formatMoney(parsed)}` : 'Record repayment'}
        </button>
        <button type='button' disabled={isRecording} onClick={onClose} className={`${SECONDARY_BUTTON_CLASS} mt-3`}>
          Cancel
        </button>
      </div>
    </div>
  );
}
