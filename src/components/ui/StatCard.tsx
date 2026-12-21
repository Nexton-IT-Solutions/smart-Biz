import type { ComponentType, ReactNode, SVGProps } from 'react';
import { Link } from 'react-router-dom';

interface StatCardProps {
  label: string;
  value: string;
  detail?: ReactNode;
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  // warn/danger colour the value, for things that need attention
  tone?: 'default' | 'warn' | 'danger';
  // when set, the whole card links there
  to?: string;
}

const VALUE_TONES = { default: 'text-ink', warn: 'text-warn', danger: 'text-danger' } as const;

// one headline number with its label, used across dashboards and reports
export default function StatCard({ label, value, detail, icon: Icon, tone = 'default', to }: StatCardProps) {
  const content = (
    <>
      <div className='flex items-center justify-between gap-3'>
        <p className='text-sm font-semibold text-muted'>{label}</p>
        {Icon && (
          <span className='grid size-10 shrink-0 place-items-center rounded-lg bg-notice text-brand-700'>
            <Icon aria-hidden className='size-5' />
          </span>
        )}
      </div>
      <p className={`mt-2 text-3xl font-extrabold wrap-anywhere ${VALUE_TONES[tone]}`}>{value}</p>
      {detail && <p className='mt-1 text-sm text-muted'>{detail}</p>}
    </>
  );

  const className = 'block rounded-2xl border border-line bg-surface p-5 transition hover:border-brand-400';

  return to ? (
    <Link to={to} className={`${className} focus-visible:outline-2 focus-visible:outline-brand-900`}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}
