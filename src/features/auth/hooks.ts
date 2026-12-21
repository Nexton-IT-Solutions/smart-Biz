import { useMutation, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { changePassword, forgotPassword, getBusinessCategories, login, registerAccount, resendOtp, resetPassword, verifyEmail } from './api';
import { useAuth } from './useAuth';

export function useBusinessCategories() {
  const { data: categories, isLoading, isError, refetch } = useQuery({
    queryKey: ['business-categories'],
    queryFn: getBusinessCategories,
    staleTime: 60 * 60 * 1000,
  });

  return { categories, isLoading, isError, refetch };
}

// errors are handled by the forms, which can show them next to a field
export function useRegister() {
  const { mutate: register, isPending: isLoading } = useMutation({ mutationFn: registerAccount });

  return { register, isLoading };
}

export function useLogin() {
  const { signIn } = useAuth();
  const { mutate: logIn, isPending: isLoading } = useMutation({ mutationFn: login, onSuccess: signIn });

  return { logIn, isLoading };
}

export function useVerifyEmail() {
  const { mutate: verify, isPending: isLoading } = useMutation({ mutationFn: verifyEmail });

  return { verify, isLoading };
}

export function useResendOtp() {
  const { mutate: resend, isPending: isLoading } = useMutation({
    mutationFn: resendOtp,
    onSuccess: (reply) => toast.success(reply.message),
    onError: (error) => toast.error(error.message),
  });

  return { resend, isLoading };
}

export function useForgotPassword() {
  const { mutate: sendResetCode, isPending: isLoading } = useMutation({
    mutationFn: forgotPassword,
    onSuccess: (reply) => toast.success(reply.message),
    onError: (error) => toast.error(error.message),
  });

  return { sendResetCode, isLoading };
}

export function useResetPassword() {
  const { mutate: reset, isPending: isLoading } = useMutation({ mutationFn: resetPassword });

  return { reset, isLoading };
}

export function useChangePassword() {
  const { mutate: change, isPending: isLoading } = useMutation({ mutationFn: changePassword });

  return { change, isLoading };
}
