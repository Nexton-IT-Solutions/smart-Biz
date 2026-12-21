import { PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import LoadError from '../../../components/ui/LoadError';
import Skeleton from '../../../components/ui/Skeleton';
import { LINK_CLASS, PRIMARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { useCreateExpenseCategory, useDeleteExpenseCategory, useExpenseCategories, useUpdateExpenseCategory } from '../hooks';

export default function ExpenseCategoriesPage() {
  const { categories, error, isLoading, refetch } = useExpenseCategories();
  const { create, isLoading: creating } = useCreateExpenseCategory();
  const { rename, isLoading: renaming } = useUpdateExpenseCategory();
  const { remove, isLoading: deleting } = useDeleteExpenseCategory();
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  // the server's refusal (e.g. a category still in use) is shown as it is
  const [message, setMessage] = useState<string | null>(null);

  const inputClass =
    'h-11 min-w-0 flex-1 rounded-lg border border-line bg-field px-4 text-[15px] text-ink outline-none transition placeholder:text-faint focus:border-brand-900 focus:ring-4 focus:ring-brand-400/25';

  return (
    <main className='mx-auto max-w-xl px-5 py-8'>
      <h1 className='text-[22px] font-extrabold'>Expense categories</h1>

      <form
        className='mt-6 flex gap-2'
        onSubmit={(event) => {
          event.preventDefault();
          if (!newName.trim()) return;
          setMessage(null);
          create(newName.trim(), {
            onSuccess: () => setNewName(''),
            onError: (failure) => setMessage(failure.message),
          });
        }}
      >
        <label htmlFor='new-expense-category' className='sr-only'>
          New category name
        </label>
        <input id='new-expense-category' value={newName} maxLength={100} onChange={(event) => setNewName(event.target.value)} placeholder='New category' className={inputClass} />
        <button type='submit' disabled={creating || newName.trim() === ''} className={`${PRIMARY_BUTTON_CLASS} w-auto shrink-0 px-4`}>
          Add
        </button>
      </form>

      {message && (
        <p role='alert' className='mt-3 text-sm text-danger'>
          {message}
        </p>
      )}

      {isLoading ? (
        <div role='status' className='mt-6'>
          <span className='sr-only'>Loading categories…</span>
          <Skeleton className='h-56 rounded-2xl' />
        </div>
      ) : error ? (
        <LoadError message={error.message} onRetry={() => refetch()} />
      ) : !categories || categories.length === 0 ? (
        <p className='mt-6 rounded-2xl border border-dashed border-line bg-surface p-8 text-center text-muted'>No categories yet. Add your first one above.</p>
      ) : (
        <ul className='mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface'>
          {categories.map((category) => (
            <li key={category.id} className='flex min-h-16 items-center gap-3 px-4 py-2'>
              {editingId === category.id ? (
                <>
                  <input
                    aria-label={`Rename ${category.name}`}
                    autoFocus
                    value={draftName}
                    maxLength={100}
                    onChange={(event) => setDraftName(event.target.value)}
                    className={inputClass}
                  />
                  <button
                    type='button'
                    disabled={renaming || draftName.trim() === ''}
                    onClick={() => {
                      setMessage(null);
                      rename(
                        { id: category.id, name: draftName.trim() },
                        {
                          onSuccess: () => setEditingId(null),
                          onError: (failure) => setMessage(failure.message),
                        },
                      );
                    }}
                    className='shrink-0 font-semibold text-brand-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-brand-900'
                  >
                    Save
                  </button>
                  <button type='button' onClick={() => setEditingId(null)} className={LINK_CLASS}>
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <span className='min-w-0 flex-1 truncate font-semibold'>{category.name}</span>
                  <button
                    type='button'
                    aria-label={`Rename ${category.name}`}
                    title='Rename'
                    onClick={() => {
                      setEditingId(category.id);
                      setDraftName(category.name);
                    }}
                    className='grid size-11 shrink-0 place-items-center rounded-lg text-brand-700 transition hover:bg-notice focus-visible:outline-2 focus-visible:outline-brand-900'
                  >
                    <PencilIcon aria-hidden className='size-5' />
                  </button>
                  <button
                    type='button'
                    aria-label={`Delete ${category.name}`}
                    title='Delete'
                    disabled={deleting}
                    onClick={() => {
                      setMessage(null);
                      remove(category.id, { onError: (failure) => setMessage(failure.message) });
                    }}
                    className='grid size-11 shrink-0 place-items-center rounded-lg text-danger transition hover:bg-danger/10 focus-visible:outline-2 focus-visible:outline-brand-900 disabled:opacity-50'
                  >
                    <TrashIcon aria-hidden className='size-5' />
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      <p className='mt-4 text-sm text-muted'>
        A category that is still used by expenses cannot be deleted — the message above will say so plainly.
      </p>
    </main>
  );
}
