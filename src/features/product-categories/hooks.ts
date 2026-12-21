import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createProductCategory, getProductCategories, type ProductCategory } from './api';

const KEY = ['product-categories'];

export function useProductCategories() {
  const { data: categories, isError, refetch } = useQuery({ queryKey: KEY, queryFn: getProductCategories });

  return { categories, isError, refetch };
}

export function useCreateProductCategory() {
  const queryClient = useQueryClient();
  const { mutate: create, isPending: isLoading } = useMutation({
    mutationFn: createProductCategory,
    // add it straight away, so it can be selected at once
    onSuccess: (created) => {
      queryClient.setQueryData<ProductCategory[]>(KEY, (old = []) => [...old, created].sort((a, b) => a.name.localeCompare(b.name)));
    },
  });

  return { create, isLoading };
}
