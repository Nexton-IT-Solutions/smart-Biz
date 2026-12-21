import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ApiError } from '../../../api/errors';
import LoadError from '../../../components/ui/LoadError';
import Skeleton from '../../../components/ui/Skeleton';
import { LINK_CLASS } from '../../../components/ui/formStyles';
import { customerDetailPath } from '../../../routes/paths';
import CustomerForm from '../components/CustomerForm';
import { useCustomer, useUpdateCustomer } from '../hooks';

export default function EditCustomerPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { customer, error, isLoading, refetch } = useCustomer(id);
  const { save, isLoading: isSaving } = useUpdateCustomer();
  const [duplicatePhone, setDuplicatePhone] = useState<string | null>(null);

  return (
    <main className='mx-auto max-w-xl px-5 py-8'>
      <h1 className='text-[22px] font-extrabold'>Edit customer</h1>

      {isLoading ? (
        <div role='status' className='mt-6'>
          <span className='sr-only'>Loading customer…</span>
          <Skeleton className='h-64 rounded-2xl' />
        </div>
      ) : error ? (
        <LoadError message={error.message} onRetry={() => refetch()} />
      ) : customer ? (
        <>
          <CustomerForm
            customer={customer}
            submitLabel='Save changes'
            isSaving={isSaving}
            onSubmit={(data, setError) => {
              setDuplicatePhone(null);
              save(
                { id: customer.id, input: data },
                {
                  onSuccess: (saved) => {
                    toast.success('Customer saved');
                    navigate(customerDetailPath(saved.id));
                  },
                  onError: (failure) => {
                    if (failure instanceof ApiError && failure.status === 409 && data.phone) {
                      setError('phone', { message: failure.message });
                      setDuplicatePhone(data.phone);
                    } else if (failure instanceof ApiError && failure.fieldErrors.phone) {
                      setError('phone', { message: failure.fieldErrors.phone });
                    } else {
                      toast.error(failure.message);
                    }
                  },
                },
              );
            }}
          />

          {duplicatePhone && (
            <p className='mt-4 text-sm'>
              <Link to={`/customers?search=${encodeURIComponent(duplicatePhone)}`} className={LINK_CLASS}>
                View existing customer
              </Link>
            </p>
          )}
        </>
      ) : null}
    </main>
  );
}
