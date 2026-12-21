import { usePermissions } from '../../profile/hooks';
import ProductForm from '../components/ProductForm';

export default function NewProductPage() {
  const { isOwner } = usePermissions();

  return (
    <main className='mx-auto max-w-xl px-5 py-8'>
      <h1 className='text-[22px] font-extrabold'>Add product</h1>
      <ProductForm isOwner={isOwner} />
    </main>
  );
}
