import type { PaymentMethod } from '../api';

const STYLES: Record<PaymentMethod, { label: string; className: string }> = {
  CASH: { label: 'Cash', className: 'bg-brand-400/15 text-brand-700' },
  MOBILE_MONEY: { label: 'MoMo', className: 'bg-notice text-brand-900' },
  CREDIT: { label: 'Credit', className: 'bg-warn/10 text-warn' },
};

export default function PaymentPill({ method }: { method?: PaymentMethod }) {
  if (!method) return null;

  const style = STYLES[method];

  return <span className={`inline-block shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${style.className}`}>{style.label}</span>;
}
