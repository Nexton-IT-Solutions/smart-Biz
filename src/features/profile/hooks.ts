import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getProfile, updateProfile } from './api';

export const ME_KEY = ['me'] as const;

// permissions can change at any time, so this is the place to ask what the
// user may do, not the sign-in reply: short stale time, refreshed on focus
export function useProfile() {
  const { data: profile, error, refetch } = useQuery({
    queryKey: ME_KEY,
    queryFn: getProfile,
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  });

  return { profile, error, refetch };
}

// derived, not stored: menus, buttons and routes ask this what may be done
export function useCan() {
  const { profile, error, refetch } = useProfile();
  const isOwner = profile?.role === 'OWNER';

  return {
    profile,
    error,
    refetch,
    isReady: !!profile,
    isOwner,
    canRecordExpenses: isOwner || !!profile?.canRecordExpenses,
    canAddProducts: isOwner || !!profile?.canAddProducts,
  };
}

export function usePermissions() {
  const { profile, error, refetch, isReady, isOwner, canAddProducts, canRecordExpenses } = useCan();

  return { profile, isReady, error, refetch, isOwner, canAddProducts, canRecordExpenses };
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { mutate: save, isPending: isLoading } = useMutation({
    mutationFn: updateProfile,
    onSuccess: (profile) => queryClient.setQueryData(ME_KEY, profile),
  });

  return { save, isLoading };
}
