import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  createCustomer,
  createRepayment,
  CUSTOMERS_PAGE_SIZE,
  getCustomer,
  getCustomers,
  getCustomerTransactions,
  getCustomersPage,
  getDebtors,
  updateCustomer,
  type CustomerInput,
  type RepaymentInput,
} from './api';
import type { Customer } from './api';

// every key starts with 'customers', so one invalidation refreshes them all
export const customerKeys = {
  all: ['customers'] as const,
  list: (search: string, hasDebt: boolean) => ['customers', 'list', search.trim().toLowerCase(), hasDebt] as const,
  detail: (id: string) => ['customer', id] as const,
  statement: (id: string) => ['statement', id] as const,
  debtors: ['debtors'] as const,
};

export function useCustomers(search = '') {
  const { data: customers, error, isLoading, refetch } = useQuery({
    queryKey: ['customers', 'picker', search.trim().toLowerCase()],
    queryFn: () => getCustomers(search),
  });

  return { customers, error, isLoading, refetch };
}

export function useCustomersInfinite(search: string, hasDebt: boolean) {
  const { data, error, isLoading, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: customerKeys.list(search, hasDebt),
    queryFn: ({ pageParam }) => getCustomersPage(search, hasDebt, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage.page + 1 < lastPage.totalPages ? lastPage.page + 1 : undefined),
  });

  return { customers: data?.pages.flatMap((page) => page.customers) ?? [], error, isLoading, refetch, fetchNextPage, hasNextPage: !!hasNextPage, isFetchingNextPage };
}

export function useCustomer(id: string) {
  const { data: customer, error, isLoading, refetch } = useQuery({
    queryKey: customerKeys.detail(id),
    queryFn: () => getCustomer(id),
    enabled: !!id,
  });

  return { customer, error, isLoading, refetch };
}

export function useCustomerTransactions(id: string) {
  const { data, error, isLoading, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: customerKeys.statement(id),
    queryFn: ({ pageParam }) => getCustomerTransactions(id, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage.page + 1 < lastPage.totalPages ? lastPage.page + 1 : undefined),
    enabled: !!id,
  });

  return {
    transactions: data?.pages.flatMap((page) => page.transactions) ?? [],
    error,
    isLoading,
    refetch,
    fetchNextPage,
    hasNextPage: !!hasNextPage,
    isFetchingNextPage,
  };
}

function cacheCustomer(queryClient: ReturnType<typeof useQueryClient>, created: Customer) {
  queryClient.invalidateQueries({ queryKey: customerKeys.all });
  queryClient.setQueryData(customerKeys.detail(created.id), created);
}

export function useCreateCustomer() {
  const queryClient = useQueryClient();
  const { mutate: create, isPending: isLoading, error } = useMutation({
    mutationFn: createCustomer,
    onSuccess: (created) => cacheCustomer(queryClient, created),
  });

  return { create, isLoading, error };
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient();
  const { mutate: save, isPending: isLoading, error } = useMutation({
    mutationFn: ({ id, input }: { id: string; input: CustomerInput }) => updateCustomer(id, input),
    onSuccess: (saved) => cacheCustomer(queryClient, saved),
  });

  return { save, isLoading, error };
}

export function useRecordRepayment(id: string) {
  const queryClient = useQueryClient();
  const { mutate: record, isPending: isRecording, error } = useMutation({
    mutationFn: (input: RepaymentInput) => createRepayment(id, input),
    onSuccess: () => {
      toast.success('Repayment recorded');
      queryClient.invalidateQueries({ queryKey: customerKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: customerKeys.statement(id) });
      queryClient.invalidateQueries({ queryKey: customerKeys.all });
      queryClient.invalidateQueries({ queryKey: customerKeys.debtors });
    },
  });

  return { record, isRecording, error };
}

export function useDebtors() {
  const { data: debtors, error, isLoading, refetch } = useQuery({
    queryKey: customerKeys.debtors,
    queryFn: getDebtors,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });

  return { debtors, error, isLoading, refetch };
}

export { CUSTOMERS_PAGE_SIZE };
