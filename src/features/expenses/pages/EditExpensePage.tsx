import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ApiError } from '../../../api/errors';
import Dialog from '../../../components/ui/Dialog';
import LoadError from '../../../components/ui/LoadError';
import Skeleton from '../../../components/ui/Skeleton';
import { SECONDARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { PATHS } from '../../../routes/paths';
import { usePermissions } from '../../profile/hooks';
import ExpenseForm from '../components/ExpenseForm';
import { useDeleteExpense, useExpense, useUpdateExpense } from '../hooks';

export default function EditExpensePage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { isOwner } = usePermissions();
  const { expense, error, isLoading, refetch } = useExpense(id);
  const { save, isLoading: isSaving } = useUpdateExpense();
  const { remove, isLoading: isDeleting } = useDeleteExpense();
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  return (
    <main className='mx-auto max-w-xl px-5 py-8'>
      <h1 className='text-[22px] font-extrabold'>Edit expense</h1>

      {isLoading ? (
        <div role='status' className='mt-6'>
          <span className='sr-only'>Loading expense…</span>
          <Skeleton className='h-96 rounded-2xl' />
        </div>
      ) : error ? (
        <LoadError message={error.message} onRetry={() => refetch()} />
      ) : expense ? (
        <>
          <ExpenseForm
            expense={expense}
            isOwner={isOwner}
            submitLabel='Save changes'
            isSaving={isSaving}
            onSubmit={(input, setError) =>
              save(
                { id: expense.id, input },
                {
                  onSuccess: () => {
                    toast.success('Expense saved');
                    navigate(PATHS.expenses);
                  },
                  onError: (failure) => {
                    if (failure instanceof ApiError) {
                      const fields = ['name', 'amount', 'categoryId', 'date', 'note'] as const;
                      const known = fields.filter((field) => failure.fieldErrors[field]);
                      known.forEach((field) => setError(field, { message: failure.fieldErrors[field] }));
                      if (known.length) return;
                    }
                    toast.error(failure.message);
                  },
                },
              )
            }
          />

          <button
            type='button'
            onClick={() => setConfirmingDelete(true)}
            className='mt-6 inline-flex min-h-11 items-center font-semibold text-danger underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-brand-900'
          >
            Delete expense
          </button>

          {confirmingDelete && (
            <Dialog title='Delete this expense?' onClose={() => !isDeleting && setConfirmingDelete(false)}>
              <p className='mt-2 text-muted'>This removes it for good.</p>
              <div className='mt-6 flex flex-col gap-3'>
                <button
                  type='button'
                  disabled={isDeleting}
                  onClick={() =>
                    remove(expense.id, {
                      onSuccess: () => {
                        toast.success('Expense deleted');
                        navigate(PATHS.expenses, { replace: true });
                      },
                      onError: (failure) => toast.error(failure.message),
                    })
                  }
                  className='inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-danger px-6 font-semibold text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger disabled:cursor-not-allowed disabled:opacity-60'
                >
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </button>
                <button type='button' disabled={isDeleting} onClick={() => setConfirmingDelete(false)} className={SECONDARY_BUTTON_CLASS}>
                  Cancel
                </button>
              </div>
            </Dialog>
          )}
        </>
      ) : null}
    </main>
  );
}
