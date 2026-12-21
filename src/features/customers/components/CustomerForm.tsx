import { zodResolver } from '@hookform/resolvers/zod';
import { PhoneIcon, UserIcon } from '@heroicons/react/24/outline';
import { useForm, type UseFormSetError } from 'react-hook-form';
import { z } from 'zod';
import TextField from '../../../components/form/TextField';
import { PRIMARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { isGhanaPhone } from '../../../lib/phone';
import type { Customer, CustomerInput } from '../api';

const customerSchema = z.object({
  name: z.string().trim().min(1, 'Enter the customer’s name.').max(255, 'Use 255 characters or fewer.'),
  phone: z
    .string()
    .trim()
    .refine((value) => value === '' || isGhanaPhone(value), 'Enter a Ghana phone number like 0244123456.'),
});

export type CustomerFormInputs = z.infer<typeof customerSchema>;

interface CustomerFormProps {
  customer?: Customer;
  submitLabel: string;
  isSaving: boolean;
  onSubmit: (data: CustomerInput, setError: UseFormSetError<CustomerFormInputs>) => void;
}

export default function CustomerForm({ customer, submitLabel, isSaving, onSubmit }: CustomerFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CustomerFormInputs>({
    resolver: zodResolver(customerSchema),
    defaultValues: { name: customer?.name ?? '', phone: customer?.phone ?? '' },
  });

  return (
    <form
      onSubmit={handleSubmit((data) => onSubmit({ name: data.name, phone: data.phone || undefined }, setError))}
      noValidate
      className='mt-6'
    >
      <fieldset disabled={isSaving} className='flex min-w-0 flex-col gap-5'>
        <div>
          <TextField id='customerName' label='Name' icon={UserIcon} error={errors.name?.message} {...register('name')} />
          <p className='mt-1.5 text-xs text-muted'>Their balance changes through credit sales and repayments.</p>
        </div>
        <TextField id='customerPhone' label='Phone (optional)' type='tel' icon={PhoneIcon} placeholder='0244123456' error={errors.phone?.message} {...register('phone')} />
        <button type='submit' className={PRIMARY_BUTTON_CLASS}>
          {isSaving ? 'Saving...' : submitLabel}
        </button>
      </fieldset>
    </form>
  );
}
