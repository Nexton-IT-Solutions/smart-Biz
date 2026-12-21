import { request } from '../../api/client';

export interface ProductCategory {
  id: string;
  name: string;
  createdAt: string;
}

export function getProductCategories(): Promise<ProductCategory[]> {
  return request('/product-categories', { fallbackError: 'Could not load categories' });
}

export function createProductCategory(name: string): Promise<ProductCategory> {
  return request('/product-categories', { method: 'POST', body: { name }, fallbackError: 'Could not create the category' });
}
