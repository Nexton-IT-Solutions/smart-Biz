import { zodResolver } from '@hookform/resolvers/zod';
import { ShoppingBagIcon, DevicePhoneMobileIcon, EnvelopeIcon, UserIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { ApiError } from '../../../api/errors';
import PasswordField from '../../../components/form/PasswordField';
import TextField from '../../../components/form/TextField';
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { cleanPhone } from '../../../lib/phone';
import { verifyEmailPath } from '../../../routes/paths';
import AuthTabs from '../components/AuthTabs';
import CategoryField from '../components/CategoryField';
import { useRegister } from '../hooks';
import { registerSchema, type RegisterFormInputs } from '../schemas';

const FIELD_NAMES = Object.keys(registerSchema.shape) as (keyof RegisterFormInputs)[];

// the step each field belongs to, so a server error lands where it can be fixed
const STEP_OF_FIELD: Partial<Record<keyof RegisterFormInputs, number>> = {
  fullName: 1,
  email: 1,
  password: 1,
  businessName: 2,
  categoryId: 2,
  phone: 2,
};

const STEP_FIELDS: (keyof RegisterFormInputs)[][] = [
  ['fullName', 'email', 'password'],
  ['businessName', 'categoryId', 'phone'],
  [],
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register: createAccount, isLoading } = useRegister();
  const [step, setStep] = useState(1);
  const {
    register,
    handleSubmit,
    setError,
    trigger,
    watch,
    formState: { errors },
  } = useForm<RegisterFormInputs>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: '', businessName: '', categoryId: '', phone: '', email: '', password: '' },
  });

  function showServerError(error: Error) {
    if (!(error instanceof ApiError)) {
      toast.error(error.message);
      return;
    }

    // "already exists" replies name the field only in the message
    if (error.status === 409 && error.message.includes('email')) {
      setError('email', { message: 'An account with this email already exists.' });
      setStep(1);
      return;
    }
    if (error.status === 409 && error.message.includes('phone')) {
      setError('phone', { message: 'An account with this phone number already exists.' });
      setStep(2);
      return;
    }

    const known = FIELD_NAMES.filter((name) => error.fieldErrors[name]);
    known.forEach((name) => setError(name, { message: error.fieldErrors[name] }));
    if (known.length > 0) {
      const first = STEP_OF_FIELD[known[0]];
      if (first) setStep(first);
      return;
    }
    toast.error(error.message);
  }

  async function next() {
    if (await trigger(STEP_FIELDS[step - 1])) setStep((current) => Math.min(3, current + 1));
  }

  function onSubmit(data: RegisterFormInputs) {
    createAccount(
      {
        fullName: data.fullName,
        businessName: data.businessName,
        email: data.email,
        password: data.password,
        phone: data.phone ? cleanPhone(data.phone) : undefined,
        categoryId: data.categoryId || undefined,
      },
      {
        onSuccess: (account) => {
          toast.success(account.message);
          navigate(verifyEmailPath(account.email, data.phone ? cleanPhone(data.phone) : undefined), { state: { sentAt: Date.now() } });
        },
        onError: showServerError,
      },
    );
  }

  const [reviewFullName, reviewBusinessName, reviewEmail, reviewPhone] = watch(['fullName', 'businessName', 'email', 'phone']);

  return (
    <>
      <AuthTabs />
      <h1 className='mt-10 text-[22px] font-extrabold'>Start your free trial</h1>
      <p className='mt-1.5 text-muted'>Set up your business in under 2 minutes.</p>

      <div className='mt-6' role='status' aria-label={`Step ${step} of 3`}>
        <div className='flex gap-2' aria-hidden>
          {[1, 2, 3].map((part) => (
            <span key={part} className={`h-1.5 flex-1 rounded-full ${part <= step ? 'bg-brand-400' : 'bg-line'}`} />
          ))}
        </div>
        <p className='mt-2 text-sm font-semibold text-muted'>Step {step} of 3</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className='mt-6'>
        <fieldset disabled={isLoading} className='grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-x-4'>
          {step === 1 && (
            <>
              <div className='min-w-0 sm:col-span-2'>
                <TextField id='fullName' label='Full name' icon={UserIcon} placeholder='Kofi Mensah' autoComplete='name' error={errors.fullName?.message} {...register('fullName')} />
              </div>
              <TextField id='email' label='Email' type='email' icon={EnvelopeIcon} placeholder='kofi@gmail.com' autoComplete='email' error={errors.email?.message} {...register('email')} />
              <div className='min-w-0 sm:col-span-2'>
                <PasswordField id='password' label='Password' placeholder='Minimum 8 characters' autoComplete='new-password' error={errors.password?.message} {...register('password')} />
              </div>
              <button type='button' onClick={() => void next()} className={`${PRIMARY_BUTTON_CLASS} mt-1 sm:col-span-2`}>
                Continue
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <TextField id='businessName' label='Business name' icon={ShoppingBagIcon} placeholder='Kofi Stores' autoComplete='organization' error={errors.businessName?.message} {...register('businessName')} />
              <CategoryField {...register('categoryId')} />
              <TextField id='phone' label='Phone' type='tel' icon={DevicePhoneMobileIcon} placeholder='024 XXX XXXX' autoComplete='tel' error={errors.phone?.message} {...register('phone')} />
              <div className='flex gap-3 sm:col-span-2'>
                <button type='button' onClick={() => setStep(1)} className={`${SECONDARY_BUTTON_CLASS} mt-1 w-auto flex-1`}>
                  Back
                </button>
                <button type='button' onClick={() => void next()} className={`${PRIMARY_BUTTON_CLASS} mt-1 flex-1`}>
                  Continue
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className='rounded-2xl border border-line bg-field p-4 sm:col-span-2'>
                <dl className='space-y-2 text-[15px]'>
                  <div className='flex items-center justify-between gap-3'>
                    <dt className='text-muted'>Name</dt>
                    <dd className='font-semibold'>{reviewFullName}</dd>
                  </div>
                  <div className='flex items-center justify-between gap-3'>
                    <dt className='text-muted'>Email</dt>
                    <dd className='font-semibold wrap-anywhere'>{reviewEmail}</dd>
                  </div>
                  <div className='flex items-center justify-between gap-3'>
                    <dt className='text-muted'>Business</dt>
                    <dd className='font-semibold wrap-anywhere'>{reviewBusinessName}</dd>
                  </div>
                  <div className='flex items-center justify-between gap-3'>
                    <dt className='text-muted'>Phone</dt>
                    <dd className='font-semibold'>{reviewPhone || '—'}</dd>
                  </div>
                </dl>
              </div>
              <p className='flex items-center gap-3 rounded-lg border border-line bg-notice px-4 py-3.5 text-[0.9375rem] sm:col-span-2'>
                <span aria-hidden className='size-2 shrink-0 rounded-full bg-brand-400' />
                <span className='text-muted'>
                  <strong className='font-semibold text-ink'>14 days free</strong> — no card required
                </span>
              </p>
              <div className='flex gap-3 sm:col-span-2'>
                <button type='button' onClick={() => setStep(2)} className={`${SECONDARY_BUTTON_CLASS} mt-1 w-auto flex-1`}>
                  Back
                </button>
                <button type='submit' className={`${PRIMARY_BUTTON_CLASS} mt-1 flex-1`}>
                  {isLoading ? 'Creating your account...' : 'Create account'}
                </button>
              </div>
            </>
          )}
        </fieldset>
      </form>
    </>
  );
}
