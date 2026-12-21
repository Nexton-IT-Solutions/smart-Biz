import { request } from '../../api/client';

export interface Product {
  id: string;
  name: string;
  categoryId: string | null;
  categoryName: string | null;
  purchasePrice: number;
  sellingPrice: number;
  quantity: number;
  minStockThreshold: number | null;
  imageUrl: string | null;
  active: boolean;
  createdAt: string;
}

export interface ProductInput {
  name: string;
  sellingPrice: number;
  purchasePrice?: number;
  categoryId: string | null;
  minStockThreshold: number | null;
  imageUrl: string | null;
  // opening stock: only used when creating
  quantity?: number;
}

export interface RestockResult {
  restockId: string;
  quantityAdded: number;
  unitCost: number;
  totalCost: number;
  restockedAt: string;
  product: Product;
}

// with a picture the product goes as one part of a multipart form
function productBody(product: ProductInput, image: File | null) {
  if (!image) return product;
  const form = new FormData();
  form.append('product', new Blob([JSON.stringify(product)], { type: 'application/json' }));
  form.append('image', image);
  return form;
}

export function getProducts(): Promise<Product[]> {
  return request('/products', { fallbackError: 'Could not load your products' });
}

export function getLowStock(): Promise<Product[]> {
  return request('/products/low-stock', { fallbackError: 'Could not load low stock' });
}

export function getProduct(id: string): Promise<Product> {
  return request(`/products/${id}`, { fallbackError: 'Could not load this product' });
}

export function createProduct({ product, image }: { product: ProductInput; image: File | null }): Promise<Product> {
  return request('/products', { method: 'POST', body: productBody(product, image), fallbackError: 'Could not add the product' });
}

export function updateProduct({ id, product, image }: { id: string; product: ProductInput; image: File | null }): Promise<Product> {
  return request(`/products/${id}`, { method: 'PUT', body: productBody(product, image), fallbackError: 'Could not save the product' });
}

export function deleteProduct(id: string): Promise<void> {
  return request(`/products/${id}`, { method: 'DELETE', fallbackError: 'Could not delete the product' });
}

// not safe to send twice
export function restockProduct({ id, quantity, unitCost }: { id: string; quantity: number; unitCost: number }): Promise<RestockResult> {
  return request(`/products/${id}/restock`, {
    method: 'POST',
    body: { quantity, unitCost },
    timeoutMs: 60_000,
    fallbackError: 'Could not restock',
  });
}
