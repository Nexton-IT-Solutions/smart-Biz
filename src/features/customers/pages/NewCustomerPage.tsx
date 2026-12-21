import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ApiError } from '../../../api/errors';
import { LINK_CLASS } from '../../../components/ui/formStyles';
import { customerDetailPath } from '../../../routes/paths';
import CustomerForm from '../components/CustomerForm';
import { useCreateCustomer } from '../hooks';

export default function NewCustomerPage() {
  const navigate = useNavigate();
  const { create, isLoading } = useCreateCustomer();
  const [duplicatePhone, setDuplicatePhone] = useState<string | null>(null);

  return (
    <main className='mx-auto max-w-xl px-5 py-8'>
      <h1 className='text-[22px] font-extrabold'>Add customer</h1>

      <CustomerForm
        submitLabel='Add customer'
        isSaving={isLoading}
        onSubmit={(data, setError) => {
          setDuplicatePhone(null);
          create(data, {
            onSuccess: (created) => {
              toast.success('Customer added');
              navigate(customerDetailPath(created.id));
            },
            onError: (error) => {
              if (error instanceof ApiError && error.status === 409 && data.phone) {
                setError('phone', { message: error.message });
                setDuplicatePhone(data.phone);
              } else if (error instanceof ApiError && error.fieldErrors.phone) {
                setError('phone', { message: error.fieldErrors.phone });
              } else {
                toast.error(error.message);
              }
            },
          });
        }}
      />

      {duplicatePhone && (
        <p className='mt-4 text-sm'>
          <Link to={`/customers?search=${encodeURIComponent(duplicatePhone)}`} className={LINK_CLASS}>
            View existing customer
          </Link>
        </p>
      )}
    </main>
  );
}
