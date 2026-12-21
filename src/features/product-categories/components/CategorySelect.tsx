import { TagIcon } from '@heroicons/react/24/outline';
import FieldError from '../../../components/form/FieldError';
import { CONTROL_CLASS, LABEL_CLASS, LINK_CLASS } from '../../../components/ui/formStyles';
import { useProductCategories } from '../hooks';

interface CategorySelectProps {
  value: string;
  onChange: (id: string) => void;
  // the saved category's name, to show while the list loads
  currentName?: string | null;
  emptyLabel?: string;
  error?: string;
  onNew?: () => void;
}

export default function CategorySelect({ value, onChange, currentName, emptyLabel = 'No category', error, onNew }: CategorySelectProps) {
  const { categories, isError, refetch } = useProductCategories();
  const isListed = categories?.some((category) => category.id === value);

  return (
    <div className='min-w-0'>
      <label htmlFor='productCategory' className={LABEL_CLASS}>
        Category
      </label>
      <div className='relative mt-2'>
        <TagIcon aria-hidden className='pointer-events-none absolute left-4 top-3.5 size-5 text-faint' />
        <select id='productCategory' value={value} onChange={(event) => onChange(event.target.value)} className={`${CONTROL_CLASS} appearance-none`}>
          <option value=''>{emptyLabel}</option>
          {value && !isListed && <option value={value}>{currentName ?? 'Current category'}</option>}
          {categories?.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
      <FieldError id='productCategory-error' message={error} />
      {isError && (
        <p className='mt-1.5 text-sm text-danger'>
          Could not load categories.{' '}
          <button type='button' onClick={() => refetch()} className={LINK_CLASS}>
            Try again
          </button>
        </p>
      )}
      {onNew && (
        <button type='button' onClick={onNew} className={`min-h-11 text-sm ${LINK_CLASS}`}>
          New category
        </button>
      )}
    </div>
  );
}
