import { BanknotesIcon, CheckCircleIcon, ClockIcon, DevicePhoneMobileIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useState, type ComponentType, SVGProps } from 'react';
import { ApiError } from '../../../api/errors';
import FilterChips from '../../../components/ui/FilterChips';
import { PRIMARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import type { Customer } from '../../customers/api';
import { formatMoney, nextRoundFigures, sanitizeAmountInput } from '../../../lib/money';
import type { Sale, SaleInput, PaymentMethod } from '../api';
import { calculateDiscount, cartSubtotal, type CartDiscount, type CartLine } from '../cart';
import CustomerPicker from './CustomerPicker';

interface CheckoutSheetProps {
  lines: CartLine[];
  discount: CartDiscount | null;
  // generated when checkout opens and reused on every retry of this sale
  transactionId: string;
  onClose: () => void;
  onConfirm: (input: SaleInput) => Promise<Sale>;
  onStockConflict: (error: ApiError) => void;
  onSaleRecorded: (sale: Sale) => void;
}

const METHODS: { value: PaymentMethod; label: string; icon: ComponentType<SVGProps<SVGSVGElement>> }[] = [
  { value: 'CASH', label: 'Cash', icon: BanknotesIcon },
  { value: 'MOBILE_MONEY', label: 'Mobile Money', icon: DevicePhoneMobileIcon },
  { value: 'CREDIT', label: 'Credit', icon: ClockIcon },
];

const METHOD_LABELS: Record<PaymentMethod, string> = { CASH: 'Cash', MOBILE_MONEY: 'Mobile Money', CREDIT: 'Credit' };

// yyyy-mm-dd in local time, for the due-date input and its quick chips
function dateString(date: Date) {
  const pad = (part: number) => String(part).padStart(2, '0');

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function plusDays(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);

  return dateString(date);
}

const inputClass =
  'mt-2 h-12 w-full min-w-0 rounded-lg border border-line bg-field px-4 text-[15px] text-ink outline-none transition placeholder:text-faint focus:border-brand-900 focus:ring-4 focus:ring-brand-400/25 aria-invalid:border-danger';

export default function CheckoutSheet({ lines, discount, transactionId, onClose, onConfirm, onStockConflict, onSaleRecorded }: CheckoutSheetProps) {
  const [method, setMethod] = useState<PaymentMethod>('CASH');
  const [amountReceived, setAmountReceived] = useState('');
  const [momoTransactionId, setMomoTransactionId] = useState('');
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [dueChoice, setDueChoice] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [attemptedCredit, setAttemptedCredit] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [connectionError, setConnectionError] = useState(false);
  const [saleError, setSaleError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [receipt, setReceipt] = useState<Sale | null>(null);

  const subtotal = cartSubtotal(lines);
  const discountAmountValue = calculateDiscount(subtotal, discount);
  const total = subtotal - discountAmountValue;

  // after a credit sale the customer owes what they owed before, plus this sale
  const nowOwes = receipt
    ? (receipt.customerBalance ?? (customer ? customer.balance + (receipt.totalAmount ?? total) : (receipt.totalAmount ?? total)))
    : 0;

  const receivedValue = Number(amountReceived);
  const receivedEntered = amountReceived.trim() !== '' && Number.isFinite(receivedValue);
  const cashInsufficient = method === 'CASH' && amountReceived.trim() !== '' && (!receivedEntered || receivedValue < total);
  const dueDateError = dueDate !== '' && dueDate < dateString(new Date()) ? 'Due date must be today or later' : null;

  async function confirm() {
    if (method === 'CASH' && cashInsufficient) return;

    if (method === 'CREDIT') {
      setAttemptedCredit(true);
      if (!customer || dueDateError) return;
    }

    setSubmitting(true);
    setConnectionError(false);
    setSaleError(null);
    setFieldErrors({});

    const input: SaleInput = {
      transactionId,
      items: lines.map((line) => ({ productId: line.product.id, quantity: line.quantity })),
      paymentMethod: method,
      ...(discount ? { discount } : {}),
      ...(method === 'CASH' && receivedEntered ? { amountReceived: receivedValue } : {}),
      ...(method === 'MOBILE_MONEY' && momoTransactionId.trim() ? { momoTransactionId: momoTransactionId.trim() } : {}),
      ...(method === 'CREDIT' ? { customerId: customer?.id, dueDate: dueDate || null } : {}),
    };

    try {
      setReceipt(await onConfirm(input));
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        // the shelf changed under us: the page refreshes stock and shows where
        onStockConflict(error);
      } else if (error instanceof ApiError && error.status === 0) {
        // includes timeouts: the same transactionId makes the retry safe
        setConnectionError(true);
      } else if (error instanceof ApiError) {
        setSaleError(error.message);
        setFieldErrors(error.fieldErrors);
      } else {
        setSaleError('Could not record the sale. Try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  const customerError = fieldErrors.customerId ?? (attemptedCredit && !customer ? 'A customer is required for credit sales' : undefined);

  return (
    <div className='fixed inset-0 z-50 flex flex-col bg-surface' role='dialog' aria-modal='true' aria-label='Checkout'>
      <div className='mx-auto flex w-full max-w-xl flex-1 flex-col overflow-y-auto px-5 pb-6 pt-5'>
        <div className='flex items-start justify-between gap-3'>
          <div>
            <h2 className='text-xl font-extrabold'>How is the customer paying?</h2>
            <p className='mt-1 text-muted'>
              Total <span className='font-extrabold text-brand-700'>{formatMoney(total)}</span>
              {discountAmountValue > 0 && (
                <span className='text-sm'>
                  {' '}
                  ({formatMoney(subtotal)} − {formatMoney(discountAmountValue)} discount)
                </span>
              )}
            </p>
          </div>
          {!receipt && (
            <button
              type='button'
              disabled={submitting}
              onClick={onClose}
              aria-label='Close checkout'
              className='grid size-11 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-notice hover:text-ink focus-visible:outline-2 focus-visible:outline-brand-900 disabled:opacity-50'
            >
              <XMarkIcon aria-hidden className='size-6' />
            </button>
          )}
        </div>

        {receipt ? (
          <div className='mt-10 text-center'>
            <CheckCircleIcon aria-hidden className='mx-auto size-16 text-brand-700' />
            <h3 className='mt-4 text-2xl font-extrabold'>Sale recorded</h3>
            <p className='mt-1 text-muted'>{receipt.paymentMethod ? METHOD_LABELS[receipt.paymentMethod] : METHOD_LABELS[method]}</p>
            {method === 'CREDIT' && (
              <p className='mt-2 font-semibold text-danger'>
                {customer?.name ?? receipt.customerName ?? 'The customer'} now owes {formatMoney(nowOwes)}
              </p>
            )}
            <dl className='mx-auto mt-6 max-w-xs space-y-2 text-left'>
              <div className='flex items-center justify-between text-muted'>
                <dt>Subtotal</dt>
                <dd>{formatMoney(subtotal)}</dd>
              </div>
              <div className='flex items-center justify-between text-muted'>
                <dt>Discount</dt>
                <dd>−{formatMoney(receipt.discountAmount ?? discountAmountValue)}</dd>
              </div>
              <div className='flex items-center justify-between border-t border-line pt-3 text-xl font-extrabold text-brand-700'>
                <dt>Total</dt>
                <dd>{formatMoney(receipt.totalAmount ?? total)}</dd>
              </div>
              {receipt.changeDue !== undefined && (
                <div className='flex items-center justify-between text-muted'>
                  <dt>Change due</dt>
                  <dd>{formatMoney(receipt.changeDue)}</dd>
                </div>
              )}
            </dl>
          </div>
        ) : (
          <>
            <div role='group' aria-label='Payment method' className='mt-6 grid grid-cols-3 gap-3'>
              {METHODS.map((option) => {
                const selected = method === option.value;

                return (
                  <button
                    key={option.value}
                    type='button'
                    aria-pressed={selected}
                    onClick={() => setMethod(option.value)}
                    className={`flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border px-2 font-semibold transition focus-visible:outline-2 focus-visible:outline-brand-900 ${
                      selected ? 'border-brand-700 bg-notice text-brand-900 ring-1 ring-brand-700' : 'border-line text-muted hover:text-ink'
                    }`}
                  >
                    <option.icon aria-hidden className='size-7' />
                    {option.label}
                  </button>
                );
              })}
            </div>

            {method === 'CASH' && (
              <div className='mt-6'>
                <label htmlFor='amount-received' className='block text-sm font-semibold text-muted'>
                  Amount received <span className='font-normal text-faint'>(optional)</span>
                </label>
                <input
                  id='amount-received'
                  type='number'
                  min='0'
                  step='any'
                  inputMode='decimal'
                  value={amountReceived}
                  onChange={(event) => setAmountReceived(sanitizeAmountInput(event.target.value))}
                  placeholder='0.00'
                  aria-invalid={cashInsufficient || fieldErrors.amountReceived ? true : undefined}
                  className={inputClass}
                />
                <div className='mt-3 flex flex-wrap gap-2'>
                  <button
                    type='button'
                    onClick={() => setAmountReceived(String(total))}
                    className='min-h-11 rounded-full border border-line px-4 font-semibold text-brand-700 transition hover:bg-notice focus-visible:outline-2 focus-visible:outline-brand-900'
                  >
                    Exact {formatMoney(total)}
                  </button>
                  {nextRoundFigures(total).map((figure) => (
                    <button
                      key={figure}
                      type='button'
                      onClick={() => setAmountReceived(String(figure))}
                      className='min-h-11 rounded-full border border-line px-4 font-semibold text-brand-700 transition hover:bg-notice focus-visible:outline-2 focus-visible:outline-brand-900'
                    >
                      {formatMoney(figure)}
                    </button>
                  ))}
                </div>
                {cashInsufficient &&
                  (receivedEntered ? (
                    <p role='alert' className='mt-2 text-sm text-danger'>
                      Amount received must cover the total
                    </p>
                  ) : (
                    <p role='alert' className='mt-2 text-sm text-danger'>
                      Enter a valid amount
                    </p>
                  ))}
                {fieldErrors.amountReceived && (
                  <p role='alert' className='mt-2 text-sm text-danger'>
                    {fieldErrors.amountReceived}
                  </p>
                )}
                {receivedEntered && receivedValue >= total && (
                  <p className='mt-5 text-sm text-muted'>
                    Change due{' '}
                    <span className='block text-4xl font-extrabold text-brand-700'>{formatMoney(receivedValue - total)}</span>
                  </p>
                )}
              </div>
            )}

            {method === 'MOBILE_MONEY' && (
              <div className='mt-6'>
                <label htmlFor='momo-transaction-id' className='block text-sm font-semibold text-muted'>
                  MoMo transaction ID <span className='font-normal text-faint'>(optional)</span>
                </label>
                <input
                  id='momo-transaction-id'
                  value={momoTransactionId}
                  onChange={(event) => setMomoTransactionId(event.target.value)}
                  placeholder='e.g. 123456789012'
                  aria-invalid={fieldErrors.momoTransactionId ? true : undefined}
                  className={inputClass}
                />
                <p className='mt-2 text-sm text-muted'>From the confirmation SMS</p>
                {fieldErrors.momoTransactionId && (
                  <p role='alert' className='mt-2 text-sm text-danger'>
                    {fieldErrors.momoTransactionId}
                  </p>
                )}
                <p className='mt-5 rounded-xl bg-notice px-4 py-3 font-semibold text-warn'>Check the SMS before confirming</p>
              </div>
            )}

            {method === 'CREDIT' && (
              <div className='mt-6'>
                <CustomerPicker selected={customer} onSelect={setCustomer} error={customerError} />

                <label htmlFor='credit-due-date' className='mt-6 block text-sm font-semibold text-muted'>
                  Due date <span className='font-normal text-faint'>(optional)</span>
                </label>
                <input
                  id='credit-due-date'
                  type='date'
                  min={dateString(new Date())}
                  value={dueDate}
                  onChange={(event) => {
                    setDueDate(event.target.value);
                    setDueChoice('');
                  }}
                  aria-invalid={dueDateError || fieldErrors.dueDate ? true : undefined}
                  className={inputClass}
                />
                <div className='mt-3'>
                  <FilterChips
                    ariaLabel='Quick due date'
                    value={dueChoice}
                    onChange={(value) => {
                      setDueChoice(value);
                      setDueDate(value ? plusDays(Number(value)) : '');
                    }}
                    options={[
                      { value: '7', label: '7 days' },
                      { value: '14', label: '14 days' },
                      { value: '30', label: '30 days' },
                      { value: '', label: 'None' },
                    ]}
                  />
                </div>
                {(dueDateError || fieldErrors.dueDate) && (
                  <p role='alert' className='mt-2 text-sm text-danger'>
                    {dueDateError ?? fieldErrors.dueDate}
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </div>

      <div className='border-t border-line bg-surface'>
        <div className='mx-auto w-full max-w-xl px-5 py-4'>
          {receipt ? (
            <button type='button' onClick={() => onSaleRecorded(receipt)} className={`${PRIMARY_BUTTON_CLASS} h-14 text-lg`}>
              New sale
            </button>
          ) : (
            <>
              {connectionError && (
                <div role='alert' className='mb-3 rounded-xl bg-danger/10 px-4 py-3 text-sm font-semibold text-danger'>
                  No connection. Your cart is safe. Try again.
                </div>
              )}
              {saleError && (
                <div role='alert' className='mb-3 rounded-xl bg-danger/10 px-4 py-3 text-sm font-semibold text-danger'>
                  {saleError}
                </div>
              )}
              <button
                type='button'
                disabled={submitting || cashInsufficient || lines.length === 0}
                onClick={confirm}
                className={`${PRIMARY_BUTTON_CLASS} h-14 text-lg`}
              >
                {submitting ? (
                  <span className='inline-flex items-center gap-2'>
                    <svg aria-hidden className='size-5 animate-spin' viewBox='0 0 24 24' fill='none'>
                      <circle cx='12' cy='12' r='10' stroke='currentColor' strokeWidth='4' className='opacity-25' />
                      <path d='M22 12a10 10 0 0 0-10-10v4a6 6 0 0 1 6 6h4z' fill='currentColor' />
                    </svg>
                    Recording sale...
                  </span>
                ) : (
                  <>Confirm sale · {formatMoney(total)}</>
                )}
              </button>
              {connectionError && (
                <button type='button' onClick={confirm} disabled={submitting} className='mt-3 w-full text-center font-semibold text-brand-700 underline-offset-4 hover:underline'>
                  Retry
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
