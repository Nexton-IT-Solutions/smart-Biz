import { zodResolver } from '@hookform/resolvers/zod';
import { ArchiveBoxIcon, BellAlertIcon, CubeIcon } from '@heroicons/react/24/outline';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { ApiError } from '../../../api/errors';
import MoneyField from '../../../components/form/MoneyField';
import TextField from '../../../components/form/TextField';
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { productDetailPath } from '../../../routes/paths';
import CategorySelect from '../../product-categories/components/CategorySelect';
import NewCategoryDialog from '../../product-categories/components/NewCategoryDialog';
import type { Product } from '../api';
import { useSaveProduct } from '../hooks';
import { productSchema, type ProductFormInputs } from '../schemas';
import ImagePicker from './ImagePicker';

const FIELD_NAMES = Object.keys(productSchema.shape) as (keyof ProductFormInputs)[];

// without a product this adds a new one
export default function ProductForm({ product, isOwner }: { product?: Product; isOwner: boolean }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { save, isLoading } = useSaveProduct(product?.id);
  const [file, setFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? null);
  const [imageError, setImageError] = useState('');
  const [uploadDown, setUploadDown] = useState(false);
  const [addingCategory, setAddingCategory] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProductFormInputs>({
    resolver: zodResolver(productSchema),
    // saving replaces the whole product, so start from every stored value
    defaultValues: {
      name: product?.name ?? '',
      categoryId: product?.categoryId ?? '',
      sellingPrice: product ? String(product.sellingPrice) : '',
      purchasePrice: product ? String(product.purchasePrice) : '',
      quantity: '',
      minStockThreshold: product?.minStockThreshold?.toString() ?? '',
    },
  });

  function showServerError(error: Error, sentImage: boolean) {
    if (!(error instanceof ApiError)) return void toast.error(error.message);
    if (sentImage && error.status === 503) return setUploadDown(true);
    if (error.status === 413) return setImageError(error.message);
    if (error.status === 409) return setError('name', { message: error.message });
    if (error.status === 404 && error.message.includes('category')) {
      queryClient.invalidateQueries({ queryKey: ['product-categories'] });
      return setError('categoryId', { message: error.message });
    }

    const known = FIELD_NAMES.filter((name) => error.fieldErrors[name]);
    known.forEach((name) => setError(name, { message: error.fieldErrors[name] }));
    if (known.length) return;
    // a 400 with no field named, while uploading, is about the picture
    if (sentImage && error.status === 400) return setImageError(error.message);
    toast.error(error.message);
  }

  function submit(data: ProductFormInputs, image: File | null) {
    setImageError('');
    setUploadDown(false);
    save(
      {
        image,
        product: {
          name: data.name,
          sellingPrice: +data.sellingPrice,
          // cashiers can only add, and never see the cost price
          purchasePrice: isOwner ? +data.purchasePrice : undefined,
          categoryId: data.categoryId || null,
          minStockThreshold: data.minStockThreshold === '' ? null : +data.minStockThreshold,
          imageUrl,
          quantity: product ? undefined : +data.quantity,
        },
      },
      {
        onSuccess: (saved) => {
          toast.success(product ? 'Product saved' : 'Product added');
          navigate(productDetailPath(saved.id), { replace: true });
        },
        onError: (error) => showServerError(error, !!image),
      },
    );
  }

  return (
    <>
      <form onSubmit={handleSubmit((data) => submit(data, file))} noValidate className='mt-8'>
        <fieldset disabled={isLoading} className='grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-x-4'>
          <div className='min-w-0 sm:col-span-2'>
            <ImagePicker
              file={file}
              currentUrl={imageUrl}
              error={imageError}
              onPick={(picked, problem) => {
                setFile(picked);
                setImageError(problem);
                setUploadDown(false);
              }}
              onRemoveCurrent={() => setImageUrl(null)}
            />
          </div>
          <div className='min-w-0 sm:col-span-2'>
            <TextField id='name' label='Product name' icon={ArchiveBoxIcon} error={errors.name?.message} {...register('name')} />
          </div>
          <MoneyField id='sellingPrice' label='Selling price' placeholder='0.00' error={errors.sellingPrice?.message} {...register('sellingPrice')} />
          {isOwner && (
            <MoneyField id='purchasePrice' label='Purchase price' placeholder='0.00' error={errors.purchasePrice?.message} {...register('purchasePrice')} />
          )}
          {isOwner && watch('sellingPrice') !== '' && watch('purchasePrice') !== '' && Number(watch('sellingPrice')) < Number(watch('purchasePrice')) && (
            <p role='status' className='rounded-lg bg-warn/10 px-4 py-3 text-sm font-semibold text-warn sm:col-span-2'>
              You'd sell this at a loss
            </p>
          )}
          {!product && (
            <TextField id='quantity' label='Opening stock' inputMode='numeric' icon={CubeIcon} placeholder='0' error={errors.quantity?.message} {...register('quantity')} />
          )}
          <div className='min-w-0'>
            <TextField id='minStockThreshold' label='Low stock alert below' inputMode='numeric' icon={BellAlertIcon} placeholder='No alert' error={errors.minStockThreshold?.message} {...register('minStockThreshold')} />
            <p className='mt-1.5 text-xs text-muted'>We'll warn you when stock falls to this number.</p>
          </div>
          <div className='min-w-0 sm:col-span-2'>
            <Controller
              name='categoryId'
              control={control}
              render={({ field }) => (
                <CategorySelect
                  value={field.value}
                  onChange={field.onChange}
                  currentName={product?.categoryName}
                  error={errors.categoryId?.message}
                  onNew={isOwner ? () => setAddingCategory(true) : undefined}
                />
              )}
            />
          </div>

          {uploadDown && (
            <div role='alert' className='rounded-lg border border-danger px-4 py-3 text-sm sm:col-span-2'>
              <p>Picture upload is unavailable, so nothing was saved. Try again, or save without the new picture.</p>
              <button type='button' onClick={handleSubmit((data) => submit(data, null))} className={`${SECONDARY_BUTTON_CLASS} mt-2`}>
                Save without picture
              </button>
            </div>
          )}

          <button type='submit' className={`${PRIMARY_BUTTON_CLASS} sm:col-span-2`}>
            {isLoading ? 'Saving...' : product ? 'Save changes' : 'Add product'}
          </button>
        </fieldset>
      </form>

      {addingCategory && (
        <NewCategoryDialog onClose={() => setAddingCategory(false)} onCreated={(category) => setValue('categoryId', category.id)} />
      )}
    </>
  );
}
