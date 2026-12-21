import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { createProduct, deleteProduct, getLowStock, getProduct, getProducts, restockProduct, updateProduct } from './api';
import { ME_KEY } from '../profile/hooks';
import { productKeys } from './queryKeys';

export function useProducts() {
  // the hottest read in the app: briefly fresh, and honest again on focus
  const { data: products, error, refetch } = useQuery({
    queryKey: productKeys.list,
    queryFn: getProducts,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });

  return { products, error, refetch };
}

export function useLowStock() {
  const { data: products, error, refetch } = useQuery({
    queryKey: productKeys.lowStock,
    queryFn: getLowStock,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });

  return { products, error, refetch };
}

// isFresh: an edit saves every field, so the form must not start from old data
export function useProduct(id: string) {
  const { data: product, error, isFetchedAfterMount: isFresh, refetch } = useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => getProduct(id),
  });

  return { product, error, isFresh, refetch };
}

export function useSaveProduct(id?: string) {
  const queryClient = useQueryClient();
  const { mutate: save, isPending: isLoading } = useMutation({
    mutationFn: ({ product, image }: Parameters<typeof createProduct>[0]) =>
      id ? updateProduct({ id, product, image }) : createProduct({ product, image }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productKeys.all }),
    // a refusal may mean the owner has just changed what this user may do
    onError: () => queryClient.invalidateQueries({ queryKey: ME_KEY }),
  });

  return { save, isLoading };
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  const { mutate: remove, isPending: isLoading } = useMutation({
    mutationFn: deleteProduct,
    onSuccess: (_, id) => {
      toast.success('Product deleted');
      queryClient.removeQueries({ queryKey: productKeys.detail(id) });
      return queryClient.invalidateQueries({ queryKey: productKeys.all });
    },
    onError: (error) => toast.error(error.message),
  });

  return { remove, isLoading };
}

export function useRestock() {
  const queryClient = useQueryClient();
  const { mutate: restock, isPending: isLoading } = useMutation({
    mutationFn: restockProduct,
    retry: false,
    // otherwise an offline restock is queued and sent later without asking
    networkMode: 'always',
    onSuccess: (result) => {
      toast.success(`Added ${result.quantityAdded} to ${result.product.name}`);
      return queryClient.invalidateQueries({ queryKey: productKeys.all });
    },
  });

  return { restock, isLoading };
}
