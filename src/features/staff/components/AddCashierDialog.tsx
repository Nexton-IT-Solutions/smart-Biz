import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircleIcon, EnvelopeIcon, PhoneIcon, UserIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import TextField from '../../../components/form/TextField';
import Dialog from '../../../components/ui/Dialog';
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { isGhanaPhone } from '../../../lib/phone';
import type { StaffMember } from '../api';
import { useCreateStaff } from '../hooks';

const staffSchema = z.object({
  fullName: z.string().trim().min(1, 'Enter their full name.').max(255, 'Use 255 characters or fewer.'),
  email: z.string().trim().min(1, 'Enter their email.').email('Enter a valid email address.'),
  phone: z
    .string()
    .trim()
    .refine((value) => value === '' || isGhanaPhone(value), 'Enter a Ghana phone number like 0244123456.'),
});

type StaffFormInputs = z.infer<typeof staffSchema>;

// the owner's add-cashier popup: credentials in, confirmation out, one dialog
export default function AddCashierDialog({ onClose }: { onClose: () => void }) {
  const { create, isLoading } = useCreateStaff();
  const [created, setCreated] = useState<StaffMember | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<StaffFormInputs>({ resolver: zodResolver(staffSchema) });

  async function shareDetails() {
    if (!created?.email) return;

    const text = `Your SmartBiz login email is ${created.email}. We've emailed you a temporary password — you'll be asked to choose your own on first login.`;

    if (navigator.share) {
      try {
        await navigator.share({ title: 'SmartBiz login details', text });
      } catch {
        // closed the share sheet
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      toast.success('Login details copied');
    } catch {
      toast.error('Could not copy the login details');
    }
  }

  return (
    <Dialog title='Add cashier' onClose={() => !isLoading && onClose()}>
      {created ? (
        <>
          <div className='mt-4 text-center'>
            <CheckCircleIcon aria-hidden className='mx-auto size-14 text-brand-700' />
            <h3 className='mt-3 text-lg font-extrabold'>Cashier created</h3>
          </div>

          <div className='mt-4 rounded-xl border border-line bg-field p-4'>
            <p className='text-[12.5px] font-semibold text-muted'>Login email</p>
            <p className='mt-1 font-bold wrap-anywhere'>{created.email}</p>
            <p className='mt-2 text-sm text-muted'>We've emailed them a temporary password. They'll be asked to choose their own on first login.</p>
          </div>

          <div className='mt-6 flex flex-col gap-3'>
            <button type='button' onClick={() => void shareDetails()} className={PRIMARY_BUTTON_CLASS}>
              Share login details
            </button>
            <button type='button' onClick={onClose} className={SECONDARY_BUTTON_CLASS}>
              Done
            </button>
          </div>
        </>
      ) : (
        <form
          onSubmit={handleSubmit((data) =>
            create(
              { fullName: data.fullName, email: data.email, phone: data.phone || undefined },
              {
                onSuccess: setCreated,
                onError: (error) => {
                  const maybeApi = error as { fieldErrors?: Record<string, string>; message: string };
                  if (maybeApi.fieldErrors?.email) setError('email', { message: maybeApi.fieldErrors.email });
                  else if (maybeApi.fieldErrors?.phone) setError('phone', { message: maybeApi.fieldErrors.phone });
                  else toast.error(error.message);
                },
              },
            ),
          )}
          noValidate
          className='mt-5'
        >
          <fieldset disabled={isLoading} className='flex min-w-0 flex-col gap-5'>
            <TextField id='staffName' label='Full name' icon={UserIcon} error={errors.fullName?.message} {...register('fullName')} />
            <TextField id='staffEmail' label='Email' type='email' icon={EnvelopeIcon} placeholder='kofi@gmail.com' autoComplete='email' error={errors.email?.message} {...register('email')} />
            <TextField id='staffPhone' label='Phone (optional)' type='tel' icon={PhoneIcon} placeholder='0244123456' autoComplete='tel' error={errors.phone?.message} {...register('phone')} />
            <button type='submit' className={PRIMARY_BUTTON_CLASS}>
              {isLoading ? 'Adding...' : 'Add cashier'}
            </button>
            <button type='button' disabled={isLoading} onClick={onClose} className={SECONDARY_BUTTON_CLASS}>
              Cancel
            </button>
          </fieldset>
        </form>
      )}
    </Dialog>
  );
}
