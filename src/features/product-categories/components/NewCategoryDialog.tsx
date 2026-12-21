import { zodResolver } from '@hookform/resolvers/zod';
import { TagIcon } from '@heroicons/react/24/outline';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { ApiError } from '../../../api/errors';
import TextField from '../../../components/form/TextField';
import Dialog from '../../../components/ui/Dialog';
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import type { ProductCategory } from '../api';
import { useCreateProductCategory } from '../hooks';

const schema = z.object({
  name: z.string().trim().min(1, 'Enter a category name.').max(100, 'Use 100 characters or fewer.'),
});

interface NewCategoryDialogProps {
  onClose: () => void;
  onCreated?: (category: ProductCategory) => void;
}

// has its own form, so it must not be placed inside another one
export default function NewCategoryDialog({ onClose, onCreated }: NewCategoryDialogProps) {
  const { create, isLoading } = useCreateProductCategory();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { name: '' } });

  function onSubmit({ name }: z.infer<typeof schema>) {
    create(name, {
      onSuccess: (category) => {
        toast.success('Category created');
        onCreated?.(category);
        onClose();
      },
      onError: (error) => {
        const fieldError = error instanceof ApiError ? error.fieldErrors.name : undefined;
        setError('name', { message: fieldError ?? error.message });
      },
    });
  }

  return (
    <Dialog title='New category' onClose={() => !isLoading && onClose()}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className='mt-5'>
        <fieldset disabled={isLoading} className='flex min-w-0 flex-col gap-4'>
          <TextField id='categoryName' label='Category name' icon={TagIcon} placeholder='Drinks' error={errors.name?.message} {...register('name')} />
          <button type='submit' className={PRIMARY_BUTTON_CLASS}>
            {isLoading ? 'Creating...' : 'Create category'}
          </button>
          <button type='button' onClick={onClose} className={SECONDARY_BUTTON_CLASS}>
            Cancel
          </button>
        </fieldset>
      </form>
    </Dialog>
  );
}
