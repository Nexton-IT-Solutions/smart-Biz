import { zodResolver } from '@hookform/resolvers/zod';
import { EnvelopeIcon } from '@heroicons/react/24/outline';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ApiError } from '../../../api/errors';
import PasswordField from '../../../components/form/PasswordField';
import TextField from '../../../components/form/TextField';
import { LINK_CLASS, PRIMARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { forgotPasswordPath, verifyEmailPath } from '../../../routes/paths';
import AuthTabs from '../components/AuthTabs';
import { useLogin } from '../hooks';
import { loginSchema, type LoginFormInputs } from '../schemas';

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { logIn, isLoading } = useLogin();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: searchParams.get('email') ?? '', password: '' },
  });

  // once signed in, GuestRoute moves the user on
  function onSubmit(data: LoginFormInputs) {
    logIn(data, {
      onError: (error) => {
        toast.error(error.message);
        const needsVerifying = error instanceof ApiError && error.status === 403 && error.message.includes('not verified');
        if (needsVerifying) navigate(verifyEmailPath(data.email));
      },
    });
  }

  return (
    <>
      <AuthTabs />
      <h1 className='mt-10 text-[22px] font-extrabold'>Welcome back</h1>
      <p className='mt-1.5 text-muted'>Sign in to manage your business.</p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className='mt-8'>
        <fieldset disabled={isLoading} className='flex min-w-0 flex-col gap-5'>
          <TextField id='email' label='Email' type='email' icon={EnvelopeIcon} placeholder='kofi@gmail.com' autoComplete='email' error={errors.email?.message} {...register('email')} />
          <PasswordField id='password' label='Password' placeholder='Your password' autoComplete='current-password' error={errors.password?.message} {...register('password')} />
          <Link to={forgotPasswordPath(watch('email'))} className={`-mt-2 self-end text-sm ${LINK_CLASS}`}>
            Forgot password?
          </Link>
          <button type='submit' className={`${PRIMARY_BUTTON_CLASS} mt-1`}>
            {isLoading ? 'Signing in...' : 'Sign in'}
          </button>
        </fieldset>
      </form>
    </>
  );
}
