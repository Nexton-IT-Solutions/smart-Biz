import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { createStaff, disableStaff, enableStaff, getStaff, updateStaffPermissions, type StaffMember } from './api';

export const staffKeys = {
  all: ['staff'] as const,
};

// only asked for when the answer is shown (the owner's cashier filter)
export function useStaff(enabled: boolean) {
  const { data: staff, error, isLoading, refetch } = useQuery({
    queryKey: staffKeys.all,
    queryFn: getStaff,
    enabled,
    staleTime: 60_000,
  });

  return { staff, error, isLoading, refetch };
}

function replaceMember(queryClient: ReturnType<typeof useQueryClient>, saved: StaffMember) {
  queryClient.setQueryData<StaffMember[]>(staffKeys.all, (old) => (old ? old.map((member) => (member.id === saved.id ? saved : member)) : old));
}

export function useCreateStaff() {
  const queryClient = useQueryClient();
  const { mutate: create, isPending: isLoading, error } = useMutation({
    mutationFn: createStaff,
    onSuccess: (created) => {
      queryClient.setQueryData<StaffMember[]>(staffKeys.all, (old) => (old ? [...old, created] : old));
      queryClient.invalidateQueries({ queryKey: staffKeys.all });
    },
  });

  return { create, isLoading, error };
}

export function useSetStaffStatus() {
  const queryClient = useQueryClient();
  const { mutate: setStatus, isPending: isLoading, error } = useMutation({
    mutationFn: ({ id, disabled }: { id: string; disabled: boolean }) => (disabled ? disableStaff(id) : enableStaff(id)),
    onSuccess: (saved) => {
      replaceMember(queryClient, saved);
      toast.success(saved.status === 'DISABLED' ? 'Staff member disabled' : 'Staff member enabled');
    },
  });

  return { setStatus, isLoading, error };
}

// cheap and reversible, so the toggle flips at once and rolls back on error;
// the rollback itself lives in the detail screen, which owns the switch state
export function useUpdateStaffPermissions() {
  const queryClient = useQueryClient();
  const { mutate: savePermissions } = useMutation({
    mutationFn: ({ id, permissions }: { id: string; permissions: { canAddProducts: boolean; canRecordExpenses: boolean } }) =>
      updateStaffPermissions(id, permissions),
    onSuccess: (saved) => replaceMember(queryClient, saved),
  });

  return { savePermissions };
}
