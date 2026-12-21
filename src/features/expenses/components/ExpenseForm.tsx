import { zodResolver } from '@hookform/resolvers/zod';
import { ArchiveBoxIcon, CalendarIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import { useForm, type UseFormSetError } from 'react-hook-form';
import { z } from 'zod';
import MoneyField from '../../../components/form/MoneyField';
import TextField from '../../../components/form/TextField';
import { LABEL_CLASS, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { MONEY_PATTERN } from '../../../lib/money';
import type { Expense, ExpenseInput } from '../api';
import { useCreateExpenseCategory, useExpenseCategories } from '../hooks';

function todayString() {
  const now = new Date();
  const pad = (part: number) => String(part).padStart(2, '0');

  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const expenseSchema = z.object({
  name: z.string().trim().min(1, 'Enter what the expense was for.').max(255, 'Use 255 characters or fewer.'),
  amount: z
    .string()
    .trim()
    .regex(MONEY_PATTERN, 'Enter an amount like 12 or 12.50.')
    .refine((value) => Number(value) >= 0.01, 'Enter an amount of at least GH₵ 0.01.'),
  categoryId: z.string(),
  date: z
    .string()
    .min(1, 'Choose a date.')
    .refine((value) => value <= todayString(), 'The date cannot be in the future.'),
  note: z.string().trim().max(1000, 'Use 1000 characters or fewer.'),
});

export type ExpenseFormInputs = z.infer<typeof expenseSchema>;

interface ExpenseFormProps {
  expense?: Expense;
  isOwner: boolean;
  submitLabel: string;
  isSaving: boolean;
  onSubmit: (input: ExpenseInput, setError: UseFormSetError<ExpenseFormInputs>) => void;
}

export default function ExpenseForm({ expense, isOwner, submitLabel, isSaving, onSubmit }: ExpenseFormProps) {
  const { categories } = useExpenseCategories();
  const { create: createCategory, isLoading: creatingCategory } = useCreateExpenseCategory();
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  // adds keep one transaction id for every retry of the same expense
  const [transactionId] = useState(() => (expense ? undefined : crypto.randomUUID()));

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    watch,
    formState: { errors },
  } = useForm<ExpenseFormInputs>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      name: expense?.name ?? '',
      amount: expense ? String(expense.amount) : '',
      categoryId: expense?.categoryId ?? '',
      date: expense?.date || todayString(),
      note: expense?.note ?? '',
    },
  });

  const note = watch('note');
  const today = todayString();

  function submit(data: ExpenseFormInputs) {
    onSubmit(
      {
        name: data.name,
        amount: Number(data.amount),
        categoryId: data.categoryId || null,
        date: data.date,
        note: data.note || undefined,
        transactionId,
      },
      setError,
    );
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className='mt-6'>
      <fieldset disabled={isSaving} className='flex min-w-0 flex-col gap-5'>
        <TextField id='expenseName' label='Name' icon={ArchiveBoxIcon} error={errors.name?.message} {...register('name')} />
        <MoneyField id='expenseAmount' label='Amount' placeholder='0.00' error={errors.amount?.message} {...register('amount')} />

        <div>
          <label htmlFor='expenseDate' className={LABEL_CLASS}>
            Date
          </label>
          <div className='relative mt-2'>
            <CalendarIcon aria-hidden className='pointer-events-none absolute left-4 top-3.5 size-5 text-faint' />
            <input
              id='expenseDate'
              type='date'
              max={today}
              aria-invalid={errors.date ? true : undefined}
              className='h-12 w-full min-w-0 rounded-lg border border-line bg-field pl-11 pr-4 text-[15px] text-ink outline-none transition focus:border-brand-900 focus:ring-4 focus:ring-brand-400/25 aria-invalid:border-danger'
              {...register('date')}
            />
          </div>
          {errors.date && (
            <p role='alert' className='mt-2 text-sm text-danger'>
              {errors.date.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor='expenseCategory' className={LABEL_CLASS}>
            Category
          </label>
          <select
            id='expenseCategory'
            aria-invalid={errors.categoryId ? true : undefined}
            className='mt-2 h-12 w-full min-w-0 rounded-lg border border-line bg-field px-4 text-[15px] text-ink outline-none transition focus:border-brand-900 focus:ring-4 focus:ring-brand-400/25 aria-invalid:border-danger'
            {...register('categoryId')}
          >
            <option value=''>No category</option>
            {(categories ?? []).map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          {errors.categoryId && (
            <p role='alert' className='mt-2 text-sm text-danger'>
              {errors.categoryId.message}
            </p>
          )}

          {isOwner &&
            (addingCategory ? (
              <div className='mt-3 flex gap-2'>
                <input
                  aria-label='New category name'
                  value={newCategoryName}
                  maxLength={100}
                  onChange={(event) => setNewCategoryName(event.target.value)}
                  placeholder='Category name'
                  className='h-11 min-w-0 flex-1 rounded-lg border border-line bg-field px-4 text-[15px] text-ink outline-none transition placeholder:text-faint focus:border-brand-900 focus:ring-4 focus:ring-brand-400/25'
                />
                <button
                  type='button'
                  disabled={creatingCategory || newCategoryName.trim() === ''}
                  onClick={() =>
                    createCategory(newCategoryName.trim(), {
                      onSuccess: (created) => {
                        setValue('categoryId', created.id);
                        setNewCategoryName('');
                        setAddingCategory(false);
                      },
                    })
                  }
                  className={`${PRIMARY_BUTTON_CLASS} w-auto px-4`}
                >
                  Add
                </button>
                <button type='button' onClick={() => setAddingCategory(false)} className={`${SECONDARY_BUTTON_CLASS} w-auto px-4`}>
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type='button'
                onClick={() => setAddingCategory(true)}
                className='mt-2 inline-flex min-h-10 items-center font-semibold text-brand-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-brand-900'
              >
                + New category
              </button>
            ))}
        </div>

        <div>
          <label htmlFor='expenseNote' className={LABEL_CLASS}>
            Note <span className='font-normal text-faint'>(optional)</span>
          </label>
          <textarea
            id='expenseNote'
            rows={3}
            maxLength={1000}
            aria-invalid={errors.note ? true : undefined}
            aria-describedby='expense-note-count'
            className='mt-2 w-full min-w-0 resize-none rounded-lg border border-line bg-field px-4 py-3 text-[15px] text-ink outline-none transition placeholder:text-faint focus:border-brand-900 focus:ring-4 focus:ring-brand-400/25 aria-invalid:border-danger'
            {...register('note')}
          />
          <div className='mt-1 flex items-center justify-between'>
            {errors.note ? (
              <p role='alert' className='text-sm text-danger'>
                {errors.note.message}
              </p>
            ) : (
              <span />
            )}
            <p id='expense-note-count' className='text-xs text-faint'>
              {note.length}/1000
            </p>
          </div>
        </div>

        <button type='submit' className={PRIMARY_BUTTON_CLASS}>
          {isSaving ? 'Saving...' : submitLabel}
        </button>
      </fieldset>
    </form>
  );
}
