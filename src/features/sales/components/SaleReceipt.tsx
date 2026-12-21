import { formatMoney, totalCost } from '../../../lib/money';
import type { Sale } from '../api';
import PaymentPill from './PaymentPill';

function formatDateTime(value: string | undefined) {
  if (!value) return '—';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date);
}

// the receipt itself, shared by the sale detail screen (share/print act on it)
export default function SaleReceipt({ sale, businessName }: { sale: Sale; businessName?: string | null }) {
  const subtotal = sale.subtotalAmount ?? sale.items.reduce((sum, item) => sum + totalCost(item.unitPrice, item.quantity), 0);
  const discount = sale.discountAmount ?? 0;
  const total = sale.totalAmount ?? subtotal - discount;

  return (
    <section aria-label='Receipt' className='relative overflow-hidden rounded-2xl border border-line bg-surface'>
      {sale.voided && (
        <div className='bg-danger px-5 py-2 text-center text-sm font-extrabold tracking-widest text-white'>VOIDED</div>
      )}

      <div className='p-5'>
        <div className='text-center'>
          {businessName && <p className='text-lg font-extrabold'>{businessName}</p>}
          {sale.receiptNumber && <p className='mt-1 text-sm text-muted'>Receipt {sale.receiptNumber}</p>}
          <p className='text-sm text-muted'>{formatDateTime(sale.createdAt)}</p>
          {sale.cashierName && <p className='text-sm text-muted'>Served by {sale.cashierName}</p>}
        </div>

        <ul className='mt-5 divide-y divide-line border-y border-line'>
          {sale.items.map((item, index) => (
            <li key={`${item.productId ?? item.name}-${index}`} className='flex items-start justify-between gap-3 py-3'>
              <div className='min-w-0'>
                <p className='font-semibold wrap-anywhere'>{item.name}</p>
                <p className='text-sm text-muted'>
                  {item.quantity} × {formatMoney(item.unitPrice)}
                </p>
              </div>
              <span className='shrink-0 font-semibold'>{formatMoney(item.totalAmount ?? totalCost(item.unitPrice, item.quantity))}</span>
            </li>
          ))}
          {sale.items.length === 0 && <li className='py-3 text-muted'>No items on this receipt.</li>}
        </ul>

        <dl className='mt-4 space-y-2 text-[15px]'>
          <div className='flex items-center justify-between text-muted'>
            <dt>Subtotal</dt>
            <dd>{formatMoney(subtotal)}</dd>
          </div>
          {discount > 0 && (
            <div className='flex items-center justify-between text-muted'>
              <dt>Discount</dt>
              <dd>−{formatMoney(discount)}</dd>
            </div>
          )}
          <div className='flex items-center justify-between border-t border-line pt-3 text-xl font-extrabold text-brand-700'>
            <dt>Total</dt>
            <dd className={sale.voided ? 'line-through opacity-60' : ''}>{formatMoney(total)}</dd>
          </div>
        </dl>

        <div className='mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4 text-sm'>
          <PaymentPill method={sale.paymentMethod} />
          {sale.customerName && <span className='font-semibold'>{sale.customerName}</span>}
          {!sale.customerName && sale.paymentMethod === 'CREDIT' && <span className='text-muted'>Credit</span>}
        </div>

        {sale.paymentMethod === 'CASH' && sale.amountReceived !== undefined && (
          <dl className='mt-3 space-y-1 text-sm text-muted'>
            <div className='flex items-center justify-between'>
              <dt>Amount received</dt>
              <dd>{formatMoney(sale.amountReceived)}</dd>
            </div>
            {sale.changeDue !== undefined && (
              <div className='flex items-center justify-between'>
                <dt>Change due</dt>
                <dd>{formatMoney(sale.changeDue)}</dd>
              </div>
            )}
          </dl>
        )}

        {sale.paymentMethod === 'MOBILE_MONEY' && sale.momoReference && (
          <p className='mt-3 text-sm text-muted'>
            MoMo reference <span className='font-semibold text-ink'>{sale.momoReference}</span>
          </p>
        )}

        {sale.paymentMethod === 'CREDIT' && sale.customerBalance !== undefined && (
          <p className='mt-3 text-sm font-semibold text-danger'>
            {sale.customerName ?? 'The customer'} now owes {formatMoney(sale.customerBalance)}
          </p>
        )}

        {sale.paymentMethod === 'CREDIT' && sale.dueDate && (
          <p className='mt-3 text-sm text-muted'>
            Due <span className='font-semibold text-ink'>{formatDateTime(sale.dueDate)}</span>
          </p>
        )}

        {sale.voided && (
          <div className='mt-5 rounded-xl bg-danger/10 p-4 text-sm text-danger'>
            <p className='font-extrabold tracking-widest'>VOIDED</p>
            {sale.voidReason && <p className='mt-1 wrap-anywhere'>“{sale.voidReason}”</p>}
            <p className='mt-1'>
              {sale.voidedBy ? `Voided by ${sale.voidedBy}` : 'Voided'}
              {sale.voidedAt ? ` · ${formatDateTime(sale.voidedAt)}` : ''}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
