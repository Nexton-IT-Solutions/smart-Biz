import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import FieldError from '../../../components/form/FieldError';
import { LABEL_CLASS, LINK_CLASS, PRIMARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { refreshSession } from '../../../api/refresh';
import { loginPath, PATHS } from '../../../routes/paths';
import { useAuth } from '../useAuth';
import type { Session } from '../api';
import OtpInput from '../components/OtpInput';
import ResendCountdown from '../components/ResendCountdown';
import { useResendOtp, useVerifyEmail } from '../hooks';

export default function VerifyEmailPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { verify, isLoading } = useVerifyEmail();
  const { signIn } = useAuth();
  const { resend, isLoading: isResending } = useResendOtp();
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  // in the address, so a page refresh keeps it
  const email = searchParams.get('email');
  const phone = searchParams.get('phone');

  if (!email) return <Navigate to={PATHS.register} replace />;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!email) return;
    if (otp.length !== 6) {
      setError('Enter all 6 digits.');
      return;
    }

    verify(
      { email, otp },
      {
        onSuccess: async (reply) => {
          toast.success(reply.message);

          // verified means signed in: a token in the reply, or the refresh
          // cookie the verify call just set, takes the owner straight home
          if (reply.accessToken && reply.userId) {
            signIn(reply as Session);
            navigate(PATHS.dashboard, { replace: true });
            return;
          }

          try {
            signIn(await refreshSession());
            navigate(PATHS.dashboard, { replace: true });
          } catch {
            navigate(loginPath(email), { replace: true });
          }
        },
        onError: (failure) => setError(failure.message),
      },
    );
  }

  return (
    <>
      <h1 className='text-[22px] font-extrabold'>Check your email</h1>
      <p className='mt-1.5 text-muted wrap-anywhere'>
        Enter the 6-digit code we sent to <strong className='font-semibold text-ink'>{email}</strong>
        {phone ? (
          <>
            {' '}or <strong className='font-semibold text-ink'>{phone}</strong>
          </>
        ) : null}
        . It lasts 10 minutes.
      </p>

      <form onSubmit={handleSubmit} noValidate className='mt-8'>
        <fieldset disabled={isLoading} className='flex min-w-0 flex-col gap-5'>
          <div>
            <label htmlFor='otp' className={LABEL_CLASS}>
              Verification code
            </label>
            <OtpInput
              id='otp'
              value={otp}
              onChange={(value) => {
                setOtp(value);
                setError('');
              }}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'otp-error' : undefined}
            />
            <FieldError id='otp-error' message={error} />
          </div>
          <button type='submit' className={PRIMARY_BUTTON_CLASS}>
            {isLoading ? 'Checking...' : 'Verify email'}
          </button>
        </fieldset>
      </form>

      <div className='mt-5 space-y-2'>
        <ResendCountdown email={email} sentAt={location.state?.sentAt} resend={resend} isLoading={isResending} />
        <p className='text-center text-sm'>
          <Link to={PATHS.register} className={LINK_CLASS}>
            Use a different email
          </Link>
        </p>
      </div>
    </>
  );
}
