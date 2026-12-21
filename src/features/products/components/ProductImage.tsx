import { PhotoIcon } from '@heroicons/react/24/outline';

export default function ProductImage({ src, className }: { src: string | null; className: string }) {
  if (src) return <img src={src} alt='' className={`${className} shrink-0 rounded-lg object-cover`} />;

  return (
    <span data-testid='no-image' className={`${className} grid shrink-0 place-items-center rounded-lg bg-notice text-faint`}>
      <PhotoIcon aria-hidden className='size-6' />
    </span>
  );
}
