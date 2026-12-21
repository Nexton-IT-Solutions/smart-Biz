import { Bars3BottomLeftIcon } from '@heroicons/react/24/outline';
import type { ComponentProps } from 'react';
import { CONTROL_CLASS, LABEL_CLASS, LINK_CLASS } from '../../../components/ui/formStyles';
import { useBusinessCategories } from '../hooks';

export default function CategoryField(selectProps: ComponentProps<'select'>) {
  const { categories, isLoading, isError, refetch } = useBusinessCategories();

  return (
    <div className='min-w-0'>
      <label htmlFor='categoryId' className={LABEL_CLASS}>
        Category
      </label>
      <div className='relative mt-2'>
        <Bars3BottomLeftIcon aria-hidden className='pointer-events-none absolute left-4 top-3.5 size-5 text-faint' />
        <select id='categoryId' className={`${CONTROL_CLASS} appearance-none`} {...selectProps}>
          <option value=''>{isLoading ? 'Loading...' : 'Select...'}</option>
          {categories?.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
      {isError && (
        <p className='mt-1.5 text-sm text-danger'>
          Could not load categories.{' '}
          <button type='button' onClick={() => refetch()} className={LINK_CLASS}>
            Try again
          </button>
        </p>
      )}
    </div>
  );
}
