export default function Logo() {
  return (
    <div className='flex items-center gap-3'>
      <span aria-hidden className='grid size-11 grid-cols-2 gap-1 rounded-lg bg-brand-400 p-3'>
        <span className='rounded-[2px] bg-brand-900' />
        <span className='rounded-[2px] bg-brand-900/70' />
        <span className='rounded-[2px] bg-brand-900/70' />
        <span className='rounded-[2px] bg-brand-900/45' />
      </span>
      <span className='text-xl font-extrabold'>SmartBiz</span>
    </div>
  );
}
