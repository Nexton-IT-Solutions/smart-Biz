import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createExpense,
  createExpenseCategory,
  deleteExpense,
  deleteExpenseCategory,
  getExpense,
  getExpenseCategories,
  getExpenses,
  getExpenseSummary,
  updateExpense,
  updateExpenseCategory,
  type ExpenseFilters,
  type ExpenseInput,
} from './api';
import type { ExpenseCategory } from './api';

export const expenseKeys = {
  all: ['expenses'] as const,
  list: (filters: ExpenseFilters) => ['expenses', filters] as const,
  detail: (id: string) => ['expense', id] as const,
  summary: (from: string, to: string) => ['expense-summary', from, to] as const,
  categories: ['expense-categories'] as const,
};

function invalidateExpenses(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: expenseKeys.all });
  queryClient.invalidateQueries({ queryKey: ['expense-summary'] });
}

export function useExpenses(filters: ExpenseFilters) {
  const { data, error, isLoading, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: expenseKeys.list(filters),
    queryFn: ({ pageParam }) => getExpenses(filters, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage.page + 1 < lastPage.totalPages ? lastPage.page + 1 : undefined),
  });

  return { expenses: data?.pages.flatMap((page) => page.expenses) ?? [], error, isLoading, refetch, fetchNextPage, hasNextPage: !!hasNextPage, isFetchingNextPage };
}

export function useExpense(id: string) {
  const { data: expense, error, isLoading, refetch } = useQuery({
    queryKey: expenseKeys.detail(id),
    queryFn: () => getExpense(id),
    enabled: !!id,
  });

  return { expense, error, isLoading, refetch };
}

export function useExpenseSummary(from: string, to: string, enabled: boolean) {
  const { data: summary, error, isLoading, refetch } = useQuery({
    queryKey: expenseKeys.summary(from, to),
    queryFn: () => getExpenseSummary(from, to),
    enabled,
    staleTime: 30_000,
  });

  return { summary, error, isLoading, refetch };
}

export function useCreateExpense() {
  const queryClient = useQueryClient();
  const { mutate: create, isPending: isLoading, error } = useMutation({
    mutationFn: createExpense,
    onSuccess: () => invalidateExpenses(queryClient),
  });

  return { create, isLoading, error };
}

export function useUpdateExpense() {
  const queryClient = useQueryClient();
  const { mutate: save, isPending: isLoading, error } = useMutation({
    mutationFn: ({ id, input }: { id: string; input: ExpenseInput }) => updateExpense(id, input),
    onSuccess: (saved) => {
      queryClient.setQueryData(expenseKeys.detail(saved.id), saved);
      invalidateExpenses(queryClient);
    },
  });

  return { save, isLoading, error };
}

export function useDeleteExpense() {
  const queryClient = useQueryClient();
  const { mutate: remove, isPending: isLoading, error } = useMutation({
    mutationFn: deleteExpense,
    onSuccess: () => invalidateExpenses(queryClient),
  });

  return { remove, isLoading, error };
}

export function useExpenseCategories() {
  const { data: categories, error, isLoading, refetch } = useQuery({
    queryKey: expenseKeys.categories,
    queryFn: getExpenseCategories,
    staleTime: 60_000,
  });

  return { categories, error, isLoading, refetch };
}

export function useCreateExpenseCategory() {
  const queryClient = useQueryClient();
  const { mutate: create, isPending: isLoading, error } = useMutation({
    mutationFn: createExpenseCategory,
    onSuccess: (created) => {
      // add it straight away, so it can be selected at once
      queryClient.setQueryData<ExpenseCategory[]>(expenseKeys.categories, (old = []) =>
        [...old, created].sort((a, b) => a.name.localeCompare(b.name)),
      );
    },
  });

  return { create, isLoading, error };
}

export function useUpdateExpenseCategory() {
  const queryClient = useQueryClient();
  const { mutate: rename, isPending: isLoading, error } = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => updateExpenseCategory(id, name),
    onSuccess: (saved) => {
      queryClient.setQueryData<ExpenseCategory[]>(expenseKeys.categories, (old = []) =>
        old.map((category) => (category.id === saved.id ? saved : category)).sort((a, b) => a.name.localeCompare(b.name)),
      );
      invalidateExpenses(queryClient);
    },
  });

  return { rename, isLoading, error };
}

export function useDeleteExpenseCategory() {
  const queryClient = useQueryClient();
  const { mutate: remove, isPending: isLoading, error } = useMutation({
    mutationFn: deleteExpenseCategory,
    onSuccess: (_data, id) => {
      queryClient.setQueryData<ExpenseCategory[]>(expenseKeys.categories, (old = []) => old.filter((category) => category.id !== id));
      invalidateExpenses(queryClient);
    },
  });

  return { remove, isLoading, error };
}
