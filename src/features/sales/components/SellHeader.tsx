import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { useEffect, useRef } from 'react';

interface SellHeaderProps {
  businessName?: string | null;
  search: string;
  onSearchChange: (search: string) => void;
}

export default function SellHeader({ businessName, search, onSearchChange }: SellHeaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  // ready to type straight away on desktop; on a phone that would just pop the keyboard up
  useEffect(() => {
    if (window.matchMedia('(min-width: 1024px)').matches) inputRef.current?.focus();
  }, []);

  return (
    <div className='flex flex-wrap items-end justify-between gap-4'>
      <div>
        {businessName && <p className='text-sm text-muted'>{businessName}</p>}
        <h1 className='text-[22px] font-extrabold'>Sell</h1>
      </div>

      <div className='relative w-full sm:w-72'>
        <MagnifyingGlassIcon aria-hidden className='pointer-events-none absolute left-4 top-3.5 size-5 text-faint' />
        <label htmlFor='sell-search' className='sr-only'>
          Search products
        </label>
        <input
          ref={inputRef}
          id='sell-search'
          type='search'
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder='Search products'
          className='h-12 w-full min-w-0 rounded-lg border border-line bg-surface pl-11 pr-4 text-[15px] text-ink outline-none transition placeholder:text-faint focus:border-brand-900 focus:ring-4 focus:ring-brand-400/25'
        />
      </div>
    </div>
  );
}
