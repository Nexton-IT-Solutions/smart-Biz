import type { StaffMember } from '../api';

function formatExpiry(value: string | undefined) {
  if (!value) return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(date);
}

export default function StaffStatusPill({ member }: { member: StaffMember }) {
  if (member.status === 'DISABLED') {
    return <span className='inline-block shrink-0 rounded-full bg-notice px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-muted'>Disabled</span>;
  }

  if (member.status === 'TEMPORARY_PASSWORD') {
    const expiry = formatExpiry(member.temporaryPasswordExpiresAt);

    return (
      <span className='inline-block shrink-0 rounded-full bg-warn/10 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-warn'>
        Temporary password{expiry ? ` · expires ${expiry}` : ''}
      </span>
    );
  }

  return <span className='inline-block shrink-0 rounded-full bg-brand-400/15 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-brand-700'>Active</span>;
}
