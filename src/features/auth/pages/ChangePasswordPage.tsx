import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { ApiError } from '../../../api/errors';
import PasswordField from '../../../components/form/PasswordField';
import { LINK_CLASS, PRIMARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { PATHS } from '../../../routes/paths';
import { useChangePassword } from '../hooks';
import { changePasswordSchema, type ChangePasswordFormInputs } from '../schemas';
import { useAuth } from '../useAuth';

// shown by ProtectedRoute in place of every screen, so it has no route
export default function ChangePasswordPage() {
  const navigate = useNavigate();
  const { signOut, passwordChanged } = useAuth();
  const { change, isLoading } = useChangePassword();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ChangePasswordFormInputs>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '' },
  });

  function onSubmit(data: ChangePasswordFormInputs) {
    change(data, {
      onSuccess: (reply) => {
        toast.success(reply.message);
        passwordChanged();
        // a cashier's first login ends on the Sell screen, ready to trade
        navigate(PATHS.sell, { replace: true });
      },
      onError: (error) => {
        if (!(error instanceof ApiError) || error.status !== 400) return toast.error(error.message);
        if (error.fieldErrors.newPassword) return setError('newPassword', { message: error.fieldErrors.newPassword });
        setError('currentPassword', { message: error.message });
      },
    });
  }

  return (
    <main className='mx-auto max-w-md px-5 py-16'>
      <h1 className='text-[22px] font-extrabold'>Choose your password</h1>
      <p className='mt-1.5 text-muted'>Replace your temporary password to continue.</p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className='mt-8'>
        <fieldset disabled={isLoading} className='flex min-w-0 flex-col gap-5'>
          <PasswordField id='currentPassword' label='Temporary password' autoComplete='current-password' error={errors.currentPassword?.message} {...register('currentPassword')} />
          <PasswordField id='newPassword' label='New password' placeholder='Minimum 8 characters' autoComplete='new-password' error={errors.newPassword?.message} {...register('newPassword')} />
          <button type='submit' className={PRIMARY_BUTTON_CLASS}>
            {isLoading ? 'Saving...' : 'Change password'}
          </button>
        </fieldset>
      </form>

      <p className='mt-5 text-center text-sm'>
        <button type='button' onClick={signOut} className={`min-h-11 ${LINK_CLASS}`}>
          Sign out
        </button>
      </p>
    </main>
  );
}
