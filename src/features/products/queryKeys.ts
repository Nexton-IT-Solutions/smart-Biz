// every key starts with 'products', so one invalidation refreshes them all
export const productKeys = {
  all: ['products'] as const,
  list: ['products', 'list'] as const,
  lowStock: ['products', 'low-stock'] as const,
  detail: (id: string) => ['products', 'detail', id] as const,
};
