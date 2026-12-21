import { zodResolver } from '@hookform/resolvers/zod';
import { CubeIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { ApiError } from '../../../api/errors';
import MoneyField from '../../../components/form/MoneyField';
import TextField from '../../../components/form/TextField';
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { formatMoney, MONEY_PATTERN, totalCost } from '../../../lib/money';
import { getProduct, type Product } from '../api';
import { useRestock } from '../hooks';
import { productKeys } from '../queryKeys';
import { restockSchema, type RestockFormInputs } from '../schemas';

// after a timeout or server failure we don't know if the stock was added
type Doubt = { state: 'checking' } | { state: 'unchecked' } | { state: 'checked'; quantity: number };

export default function RestockDialog({ product, onClose }: { product: Product; onClose: () => void }) {
  const queryClient = useQueryClient();
  const { restock, isLoading } = useRestock();
  const [doubt, setDoubt] = useState<Doubt | null>(null);
  // the stock to compare against
  const [before, setBefore] = useState(product.quantity);
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RestockFormInputs>({
    resolver: zodResolver(restockSchema),
    defaultValues: { quantity: '', unitCost: String(product.purchasePrice) },
  });
  const [quantity, unitCost] = useWatch({ control, name: ['quantity', 'unitCost'] });
  const total = /^\d+$/.test(quantity) && MONEY_PATTERN.test(unitCost) ? totalCost(+unitCost, +quantity) : null;

  function close() {
    if (isLoading) return;
    if (doubt) queryClient.invalidateQueries({ queryKey: productKeys.all });
    onClose();
  }

  async function checkStock() {
    setDoubt({ state: 'checking' });
    try {
      const latest = await getProduct(product.id);
      setDoubt({ state: 'checked', quantity: latest.quantity });
    } catch {
      setDoubt({ state: 'unchecked' });
    }
  }

  function onSubmit(data: RestockFormInputs) {
    if (doubt?.state === 'checked') setBefore(doubt.quantity);
    setDoubt(null);
    restock(
      { id: product.id, quantity: +data.quantity, unitCost: +data.unitCost },
      {
        onSuccess: onClose,
        onError: (error) => {
          if (!(error instanceof ApiError) || error.status === 0 || error.status >= 500) return void checkStock();
          const { quantity, unitCost } = error.fieldErrors;
          if (quantity) setError('quantity', { message: quantity });
          if (unitCost) setError('unitCost', { message: unitCost });
          if (!quantity && !unitCost) setError('root', { message: error.message });
        },
      },
    );
  }

  const blocked = doubt?.state === 'checking' || doubt?.state === 'unchecked';

  return (
    <div className='fixed inset-0 z-50 flex items-end justify-center sm:items-center' role='dialog' aria-modal='true' aria-label={`Restock ${product.name}`}>
      <button type='button' aria-label='Close' disabled={isLoading} onClick={close} className='absolute inset-0 bg-ink/50 disabled:cursor-not-allowed' />
      <div className='relative max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-surface p-5 shadow-xl sm:max-w-md sm:rounded-2xl'>
        <div className='flex items-start justify-between gap-3'>
          <div>
            <h2 className='text-lg font-extrabold wrap-anywhere'>Restock {product.name}</h2>
            <p className='mt-1 text-muted'>Current stock: {product.quantity}</p>
          </div>
          <button
            type='button'
            disabled={isLoading}
            onClick={close}
            aria-label='Close'
            className='grid size-11 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-notice hover:text-ink focus-visible:outline-2 focus-visible:outline-brand-900 disabled:opacity-50'
          >
            <XMarkIcon aria-hidden className='size-6' />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className='mt-5'>
        <fieldset disabled={isLoading} className='flex min-w-0 flex-col gap-4'>
          <TextField id='restockQuantity' label='Quantity received' inputMode='numeric' icon={CubeIcon} error={errors.quantity?.message} {...register('quantity')} />
          <MoneyField id='unitCost' label='Unit cost' error={errors.unitCost?.message} {...register('unitCost')} />
          <div className='rounded-lg bg-notice px-4 py-3'>
            <p>
              New stock: <strong>{/^\d+$/.test(quantity) ? `${product.quantity} → ${product.quantity + Number(quantity)}` : '—'}</strong>
            </p>
            <p className='mt-1'>
              Total cost: <strong data-testid='total'>{total === null ? '—' : formatMoney(total)}</strong>
            </p>
            <p className='mt-1 text-sm text-muted'>This updates the product's purchase price.</p>
          </div>

          {errors.root && <p role='alert' className='text-sm text-danger'>{errors.root.message}</p>}

          {doubt && (
            <div role='alert' className='rounded-lg border border-danger px-4 py-3 text-sm'>
              <p className='font-semibold text-danger'>We couldn't confirm the restock.</p>
              {doubt.state === 'checking' && <p>Checking the stock...</p>}
              {doubt.state === 'unchecked' && (
                <>
                  <p>The stock could not be loaded either. Check it before trying again.</p>
                  <button type='button' onClick={checkStock} className={`${SECONDARY_BUTTON_CLASS} mt-2`}>
                    Check stock
                  </button>
                </>
              )}
              {doubt.state === 'checked' && (
                <p>
                  Stock was {before} and is now {doubt.quantity}.{' '}
                  {doubt.quantity === before ? 'It does not seem to have been added.' : 'It may already have been added: check before sending again.'}
                </p>
              )}
            </div>
          )}

          <button type='submit' disabled={blocked} className={PRIMARY_BUTTON_CLASS}>
            {isLoading ? 'Adding stock...' : doubt ? 'Send again' : 'Add stock'}
          </button>
          <button type='button' onClick={close} className={SECONDARY_BUTTON_CLASS}>
            Cancel
          </button>
        </fieldset>
        </form>
      </div>
    </div>
  );
}
