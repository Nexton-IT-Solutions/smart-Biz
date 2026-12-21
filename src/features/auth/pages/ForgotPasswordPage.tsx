import { zodResolver } from '@hookform/resolvers/zod';
import { EnvelopeIcon } from '@heroicons/react/24/outline';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import TextField from '../../../components/form/TextField';
import { LINK_CLASS, PRIMARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { PATHS, resetPasswordPath } from '../../../routes/paths';
import { useForgotPassword } from '../hooks';
import { forgotPasswordSchema, type ForgotPasswordFormInputs } from '../schemas';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { sendResetCode, isLoading } = useForgotPassword();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormInputs>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: searchParams.get('email') ?? '' },
  });

  function onSubmit({ email }: ForgotPasswordFormInputs) {
    sendResetCode(email, {
      onSuccess: () => navigate(resetPasswordPath(email), { state: { sentAt: Date.now() } }),
    });
  }

  return (
    <>
      <h1 className='text-[22px] font-extrabold'>Reset your password</h1>
      <p className='mt-1.5 text-muted'>We'll email you a 6-digit code.</p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className='mt-8'>
        <fieldset disabled={isLoading} className='flex min-w-0 flex-col gap-5'>
          <TextField id='email' label='Email' type='email' icon={EnvelopeIcon} placeholder='kofi@gmail.com' autoComplete='email' error={errors.email?.message} {...register('email')} />
          <button type='submit' className={PRIMARY_BUTTON_CLASS}>
            {isLoading ? 'Sending...' : 'Send code'}
          </button>
        </fieldset>
      </form>

      <p className='mt-5 text-center text-sm'>
        <Link to={PATHS.login} className={LINK_CLASS}>
          Back to sign in
        </Link>
      </p>
    </>
  );
}
