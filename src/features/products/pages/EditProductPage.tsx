import { useParams } from 'react-router-dom';
import LoadError from '../../../components/ui/LoadError';
import ProductForm from '../components/ProductForm';
import { useProduct } from '../hooks';

// owners only: see RoleRoute
export default function EditProductPage() {
  const { id = '' } = useParams();
  const { product, error, isFresh, refetch } = useProduct(id);

  return (
    <main className='mx-auto max-w-xl px-5 py-8'>
      <h1 className='text-[22px] font-extrabold'>Edit product</h1>
      {product && isFresh ? (
        <ProductForm key={product.id} product={product} isOwner />
      ) : error ? (
        <LoadError message={error.message} onRetry={() => refetch()} />
      ) : (
        <p className='mt-6 text-muted'>Loading...</p>
      )}
    </main>
  );
}
