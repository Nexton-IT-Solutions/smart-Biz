import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ApiError } from '../../../api/errors';
import FieldError from '../../../components/form/FieldError';
import PasswordField from '../../../components/form/PasswordField';
import { LABEL_CLASS, LINK_CLASS, PRIMARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { loginPath, PATHS } from '../../../routes/paths';
import OtpInput from '../components/OtpInput';
import ResendCountdown from '../components/ResendCountdown';
import { useForgotPassword, useResetPassword } from '../hooks';
import { resetPasswordSchema, type ResetPasswordFormInputs } from '../schemas';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { reset, isLoading } = useResetPassword();
  const { sendResetCode, isLoading: isSending } = useForgotPassword();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ResetPasswordFormInputs>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { otp: '', newPassword: '' },
  });
  const email = searchParams.get('email');

  if (!email) return <Navigate to={PATHS.forgotPassword} replace />;

  function onSubmit(data: ResetPasswordFormInputs) {
    if (!email) return;
    reset(
      { email, ...data },
      {
        onSuccess: (reply) => {
          toast.success(reply.message);
          navigate(loginPath(email), { replace: true });
        },
        onError: (error) => {
          const passwordError = error instanceof ApiError ? error.fieldErrors.newPassword : undefined;
          if (passwordError) setError('newPassword', { message: passwordError });
          else setError('otp', { message: error.message });
        },
      },
    );
  }

  return (
    <>
      <h1 className='text-[22px] font-extrabold'>Set a new password</h1>
      <p className='mt-1.5 text-muted wrap-anywhere'>
        If <strong className='font-semibold text-ink'>{email}</strong> has an account, we sent it a 6-digit code. It lasts 10 minutes.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className='mt-8'>
        <fieldset disabled={isLoading} className='flex min-w-0 flex-col gap-5'>
          <div>
            <label htmlFor='otp' className={LABEL_CLASS}>
              Reset code
            </label>
            <Controller
              name='otp'
              control={control}
              render={({ field }) => (
                <OtpInput
                  id='otp'
                  {...field}
                  aria-invalid={errors.otp ? true : undefined}
                  aria-describedby={errors.otp ? 'otp-error' : undefined}
                />
              )}
            />
            <FieldError id='otp-error' message={errors.otp?.message} />
          </div>
          <PasswordField id='newPassword' label='New password' placeholder='Minimum 8 characters' autoComplete='new-password' error={errors.newPassword?.message} {...register('newPassword')} />
          <button type='submit' className={PRIMARY_BUTTON_CLASS}>
            {isLoading ? 'Saving...' : 'Reset password'}
          </button>
        </fieldset>
      </form>

      <div className='mt-5 space-y-2'>
        <ResendCountdown email={email} sentAt={location.state?.sentAt} resend={sendResetCode} isLoading={isSending} />
        <p className='text-center text-sm'>
          <Link to={PATHS.login} className={LINK_CLASS}>
            Back to sign in
          </Link>
        </p>
      </div>
    </>
  );
}
