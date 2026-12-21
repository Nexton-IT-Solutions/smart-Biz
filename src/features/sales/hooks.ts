import { useMutation, useQuery, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { ApiError } from '../../api/errors';
import { customerKeys } from '../customers/hooks';
import { productKeys } from '../products/queryKeys';
import type { Product } from '../products/api';
import { getSale, getSales, voidSale, SALES_PAGE_SIZE, type SaleFilters } from './api';
import { useAuth } from '../auth/useAuth';
import { addToCart, cartCount, cartSubtotal, removeFromCart, setCartQuantity, syncCartStock, type CartDiscount, type CartLine } from './cart';

interface PersistedCart {
  lines: CartLine[];
  discount: CartDiscount | null;
  transactionId: string | null;
}

const EMPTY_CART: PersistedCart = { lines: [], discount: null, transactionId: null };

// one cart per user, kept in session storage: a refresh or an expired
// session must not lose the sale, and one user's cart never meets another's
const CART_KEY_PREFIX = 'smartbiz-cart:';

function loadCart(userId: string | null): PersistedCart {
  if (!userId) return EMPTY_CART;

  try {
    const raw = sessionStorage.getItem(`${CART_KEY_PREFIX}${userId}`);
    if (!raw) return EMPTY_CART;

    const parsed = JSON.parse(raw) as Partial<PersistedCart>;

    return {
      lines: Array.isArray(parsed.lines) ? parsed.lines : [],
      discount: parsed.discount ?? null,
      transactionId: parsed.transactionId ?? null,
    };
  } catch {
    return EMPTY_CART;
  }
}

export function useCart() {
  const { session } = useAuth();
  const userId = session?.userId ?? null;
  const storageKey = userId ? `${CART_KEY_PREFIX}${userId}` : null;

  const [cart, setCart] = useState<PersistedCart>(() => loadCart(userId));

  // a different user (sign-in, another tab) means a different saved cart
  useEffect(() => {
    setCart(loadCart(userId));
  }, [userId]);

  useEffect(() => {
    if (!storageKey) return;

    try {
      sessionStorage.setItem(storageKey, JSON.stringify(cart));
    } catch {
      // storage full or unavailable: the sale still lives in memory
    }
  }, [cart, storageKey]);

  const add = useCallback((product: Product) => setCart((current) => ({ ...current, lines: addToCart(current.lines, product) })), []);
  const setQuantity = useCallback(
    (productId: string, quantity: number) => setCart((current) => ({ ...current, lines: setCartQuantity(current.lines, productId, quantity) })),
    [],
  );
  const remove = useCallback((productId: string) => setCart((current) => ({ ...current, lines: removeFromCart(current.lines, productId) })), []);
  const clear = useCallback(() => setCart(EMPTY_CART), []);
  const syncStock = useCallback((fresh: Product[]) => setCart((current) => ({ ...current, lines: syncCartStock(current.lines, fresh) })), []);
  const setDiscount = useCallback((discount: CartDiscount | null) => setCart((current) => ({ ...current, discount })), []);
  const setTransactionId = useCallback((transactionId: string | null) => setCart((current) => ({ ...current, transactionId })), []);

  const quantities: Record<string, number> = Object.fromEntries(cart.lines.map((line) => [line.product.id, line.quantity]));

  return {
    lines: cart.lines,
    quantities,
    count: cartCount(cart.lines),
    subtotal: cartSubtotal(cart.lines),
    discount: cart.discount,
    transactionId: cart.transactionId,
    add,
    setQuantity,
    remove,
    clear,
    syncStock,
    setDiscount,
    setTransactionId,
  };
}

// the sign-out cleanup in AuthProvider removes every `smartbiz-cart:*` key;
// it cannot live here because this hook only exists while signed in

export const salesKeys = {
  all: ['sales'] as const,
  list: (filters: SaleFilters) => ['sales', filters] as const,
  detail: (id: string) => ['sale', id] as const,
};

export function useSales(filters: SaleFilters) {
  const { data, error, isLoading, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: salesKeys.list(filters),
    queryFn: ({ pageParam }) => getSales(filters, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage.page + 1 < lastPage.totalPages ? lastPage.page + 1 : undefined),
  });

  const sales = data?.pages.flatMap((page) => page.sales) ?? [];

  return { sales, error, isLoading, refetch, fetchNextPage, hasNextPage: !!hasNextPage, isFetchingNextPage };
}

export function useSale(id: string) {
  const { data: sale, error, isLoading, refetch } = useQuery({
    queryKey: salesKeys.detail(id),
    queryFn: () => getSale(id),
    enabled: !!id,
  });

  return { sale, error, isLoading, refetch };
}

// pessimistic, like every money-moving change: the spinner waits for the server
export function useVoidSale(id: string) {
  const queryClient = useQueryClient();
  const { mutate: voidThisSale, isPending: isVoiding, error } = useMutation({
    mutationFn: (reason: string) => voidSale(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: salesKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: salesKeys.all });
      queryClient.invalidateQueries({ queryKey: productKeys.all });
      queryClient.invalidateQueries({ queryKey: customerKeys.all });
      queryClient.invalidateQueries({ queryKey: ['debtors'] });
      toast.success('Sale voided');
    },
    onError: (voidError) => {
      // already voided somewhere else: show the voided receipt, not an error
      if (voidError instanceof ApiError && voidError.status === 409) {
        queryClient.invalidateQueries({ queryKey: salesKeys.detail(id) });
        queryClient.invalidateQueries({ queryKey: salesKeys.all });
      }
    },
  });

  return { voidThisSale, isVoiding, error };
}

export { SALES_PAGE_SIZE };
