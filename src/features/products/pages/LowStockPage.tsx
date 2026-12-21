import LoadError from '../../../components/ui/LoadError';
import { usePermissions } from '../../profile/hooks';
import ProductTable from '../components/ProductTable';
import { useLowStock } from '../hooks';

export default function LowStockPage() {
  const { products, error, refetch } = useLowStock();
  const { isOwner } = usePermissions();

  return (
    <main className='mx-auto max-w-6xl px-5 py-8'>
      <h1 className='text-[22px] font-extrabold'>Low stock</h1>

      {products ? (
        <ProductTable products={products} isOwner={isOwner} empty='Nothing is running low.' />
      ) : error ? (
        <LoadError message={error.message} onRetry={() => refetch()} />
      ) : (
        <p className='mt-6 text-muted'>Loading...</p>
      )}
    </main>
  );
}
