import { totalCost } from '../../lib/money';
import type { Product } from '../products/api';

export interface CartLine {
  product: Product;
  quantity: number;
}

export type DiscountMode = 'PERCENT' | 'FIXED';

export interface CartDiscount {
  mode: DiscountMode;
  // a percentage (0-100) for PERCENT, an amount in cedis for FIXED
  value: number;
}

export const MAX_LINE_QUANTITY = 1_000_000;

// a quantity past the stock (or past the most a line may hold) is never kept
function capped(quantity: number, stock: number) {
  return Math.max(0, Math.min(quantity, stock, MAX_LINE_QUANTITY));
}

export function addToCart(lines: CartLine[], product: Product): CartLine[] {
  if (product.quantity <= 0) return lines;

  const existing = lines.find((line) => line.product.id === product.id);
  if (!existing) return [...lines, { product, quantity: 1 }];

  return lines.map((line) =>
    line.product.id === product.id ? { ...line, quantity: capped(line.quantity + 1, product.quantity) } : line,
  );
}

// the cart stepper never drops a line: 1 is the floor, the trash removes
export function setCartQuantity(lines: CartLine[], productId: string, quantity: number): CartLine[] {
  return lines.map((line) =>
    line.product.id === productId ? { ...line, quantity: Math.max(1, capped(quantity, line.product.quantity)) } : line,
  );
}

export function removeFromCart(lines: CartLine[], productId: string): CartLine[] {
  return lines.filter((line) => line.product.id !== productId);
}

// after a refetch: point each line at the fresh product and pull quantities
// back inside whatever stock is actually there now (0 removes the line)
export function syncCartStock(lines: CartLine[], freshProducts: Product[]): CartLine[] {
  return lines
    .map((line) => {
      const fresh = freshProducts.find((product) => product.id === line.product.id);

      return fresh ? { product: fresh, quantity: capped(line.quantity, fresh.quantity) } : line;
    })
    .filter((line) => line.quantity > 0);
}

export function cartCount(lines: CartLine[]) {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function cartSubtotal(lines: CartLine[]) {
  return lines.reduce((sum, line) => sum + totalCost(line.product.sellingPrice, line.quantity), 0);
}

// the on-screen discount preview; the server's figures are the real ones
export function calculateDiscount(subtotal: number, discount: CartDiscount | null): number {
  if (!discount) return 0;

  if (discount.mode === 'PERCENT') {
    const percent = Math.max(0, Math.min(100, discount.value));

    // worked out in pesewas, like totalCost
    return Math.round(Math.round(subtotal * 100) * (percent / 100)) / 100;
  }

  return Math.max(0, Math.min(discount.value, subtotal));
}
