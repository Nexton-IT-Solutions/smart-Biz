import { BRAND_FEATURES } from './brandData';
import Logo from './Logo';

export default function BrandPanel() {
  return (
    <aside className='bg-grid relative hidden overflow-hidden bg-brand-900 text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:p-13'>
      <span aria-hidden className='absolute -bottom-72 -right-40 size-[34rem] rounded-full border border-white/10' />
      <Logo />
      <div className='relative my-auto py-8'>
        <p className='text-sm font-semibold uppercase tracking-widest text-brand-400'>For Ghanaian businesses</p>
        <h2 className='mt-5 max-w-md text-[clamp(28px,2.6vw,36px)] font-extrabold leading-[1.15]'>Run your business from one place</h2>
        <p className='mt-5 max-w-[22rem] text-[15px] leading-7 text-white/70'>
          Track sales, manage stock, and understand your customers — without the spreadsheets.
        </p>
        <ul className='mt-10 space-y-3 text-white/70'>
          {BRAND_FEATURES.map((feature) => (
            <li key={feature} className='flex items-center gap-3'>
              <span aria-hidden className='size-1.5 rounded-full bg-brand-400' />
              {feature}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
