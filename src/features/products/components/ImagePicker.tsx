import { useEffect, useState } from 'react';
import FieldError from '../../../components/form/FieldError';
import { LABEL_CLASS, LINK_CLASS } from '../../../components/ui/formStyles';
import { checkImage, compressImage, IMAGE_TYPES } from '../../../lib/image';
import ProductImage from './ProductImage';

interface ImagePickerProps {
  file: File | null;
  // the picture already saved, if any
  currentUrl: string | null;
  error: string;
  onPick: (file: File | null, error: string) => void;
  onRemoveCurrent: () => void;
}

export default function ImagePicker({ file, currentUrl, error, onPick, onRemoveCurrent }: ImagePickerProps) {
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className='min-w-0'>
      <p className={LABEL_CLASS}>
        Picture <span className='font-normal text-faint'>(optional)</span>
      </p>
      <div className='mt-2'>
        <label className='flex min-h-32 cursor-pointer items-center gap-4 rounded-xl border border-dashed border-line bg-field p-4 transition hover:border-brand-900 focus-within:border-brand-900 focus-within:ring-4 focus-within:ring-brand-400/25'>
          <ProductImage src={preview ?? currentUrl} className='size-24' />
          <span className='min-w-0'>
            <span className='block font-semibold text-brand-700'>Click to upload</span>
            <span className='mt-1 block text-sm text-muted'>Take a photo or pick from your gallery — we resize it to fit 1 MB.</span>
          </span>
          <input
            id='image'
            type='file'
            accept={IMAGE_TYPES.join(',')}
            className='sr-only'
            onChange={async (event) => {
              const picked = event.target.files?.[0];
              // so choosing the same file again still counts
              event.target.value = '';
              if (!picked) return;

              const problem = checkImage(picked);
              if (problem) return onPick(null, problem);

              try {
                onPick(await compressImage(picked), '');
              } catch (compressionError) {
                onPick(null, compressionError instanceof Error ? compressionError.message : 'Could not process that picture.');
              }
            }}
          />
        </label>
        {(file || currentUrl) && (
          <button type='button' onClick={() => (file ? onPick(null, '') : onRemoveCurrent())} className={`mt-1 block min-h-11 text-sm ${LINK_CLASS}`}>
            {file ? 'Discard new picture' : 'Remove picture'}
          </button>
        )}
      </div>
      <FieldError id='image-error' message={error} />
    </div>
  );
}
