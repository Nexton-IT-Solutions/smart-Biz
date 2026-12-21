import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ApiError } from '../../../api/errors';
import { PATHS } from '../../../routes/paths';
import { usePermissions } from '../../profile/hooks';
import ExpenseForm from '../components/ExpenseForm';
import { useCreateExpense } from '../hooks';

export default function NewExpensePage() {
  const navigate = useNavigate();
  const { isOwner } = usePermissions();
  const { create, isLoading } = useCreateExpense();

  return (
    <main className='mx-auto max-w-xl px-5 py-8'>
      <h1 className='text-[22px] font-extrabold'>Add expense</h1>

      <ExpenseForm
        isOwner={isOwner}
        submitLabel='Add expense'
        isSaving={isLoading}
        onSubmit={(input, setError) =>
          create(input, {
            onSuccess: () => {
              toast.success('Expense added');
              navigate(PATHS.expenses);
            },
            onError: (error) => {
              if (error instanceof ApiError) {
                const fields = ['name', 'amount', 'categoryId', 'date', 'note'] as const;
                const known = fields.filter((field) => error.fieldErrors[field]);
                known.forEach((field) => setError(field, { message: error.fieldErrors[field] }));
                if (known.length) return;
              }
              toast.error(error.message);
            },
          })
        }
      />
    </main>
  );
}
