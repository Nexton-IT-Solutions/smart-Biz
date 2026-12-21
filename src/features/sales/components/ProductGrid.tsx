import type { Product } from '../../products/api';
import ProductCard from './ProductCard';

interface ProductGridProps {
  products: Product[];
  // product id -> quantity already in the cart
  quantities: Record<string, number>;
  emptyMessage: string;
  onAdd: (product: Product) => void;
  onQuantityChange: (product: Product, quantity: number) => void;
}

export default function ProductGrid({ products, quantities, emptyMessage, onAdd, onQuantityChange }: ProductGridProps) {
  if (products.length === 0) {
    return <p className='mt-6 rounded-2xl border border-dashed border-line bg-surface p-8 text-center text-muted'>{emptyMessage}</p>;
  }

  return (
    <ul className='mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 2xl:grid-cols-4'>
      {products.map((product) => (
        <li key={product.id} id={`product-${product.id}`} className='scroll-mt-6'>
          <ProductCard product={product} quantity={quantities[product.id] ?? 0} onAdd={onAdd} onQuantityChange={onQuantityChange} />
        </li>
      ))}
    </ul>
  );
}
