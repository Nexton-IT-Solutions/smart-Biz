import { MagnifyingGlassIcon, PlusIcon } from '@heroicons/react/24/outline';
import { useEffect, useState } from 'react';
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { useCreateCustomer, useCustomers } from '../../customers/hooks';
import type { Customer } from '../../customers/api';
import { formatMoney } from '../../../lib/money';
import { isGhanaPhone } from '../../../lib/phone';

interface CustomerPickerProps {
  selected: Customer | null;
  onSelect: (customer: Customer | null) => void;
  // shown under the picker, e.g. when a credit sale is confirmed with nobody picked
  error?: string;
}

// searchable customer picker with an inline new-customer mini-form
export default function CustomerPicker({ selected, onSelect, error }: CustomerPickerProps) {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const { customers, error: loadError, isLoading } = useCustomers(debouncedSearch);
  const { create, isLoading: creating, error: createError } = useCreateCustomer();

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 250);

    return () => clearTimeout(timer);
  }, [search]);

  function submitNewCustomer() {
    if (!name.trim()) {
      setFormError('Enter the customer’s name');
      return;
    }
    if (!isGhanaPhone(phone)) {
      setFormError('Enter a valid Ghana phone number');
      return;
    }

    setFormError(null);
    create(
      { name: name.trim(), phone: phone.trim() },
      {
        onSuccess: (created) => {
          onSelect(created);
          setAdding(false);
          setName('');
          setPhone('');
          setSearch('');
        },
      },
    );
  }

  if (selected) {
    return (
      <div>
        <div className='flex items-center justify-between gap-3 rounded-xl border border-brand-700 bg-notice px-4 py-3 ring-1 ring-brand-700'>
          <div className='min-w-0'>
            <p className='font-semibold wrap-anywhere'>{selected.name}</p>
            <p className='text-sm text-muted'>
              {selected.phone ? `${selected.phone} · ` : ''}Balance {formatMoney(selected.balance)}
            </p>
          </div>
          <button type='button' onClick={() => onSelect(null)} className={SECONDARY_BUTTON_CLASS + ' w-auto shrink-0 px-4'}>
            Change
          </button>
        </div>
        {error && (
          <p role='alert' className='mt-2 text-sm text-danger'>
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className='relative'>
        <MagnifyingGlassIcon aria-hidden className='pointer-events-none absolute left-4 top-3.5 size-5 text-faint' />
        <label htmlFor='customer-search' className='sr-only'>
          Search customers by name or phone
        </label>
        <input
          id='customer-search'
          type='search'
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder='Search by name or phone'
          className='h-12 w-full min-w-0 rounded-lg border border-line bg-field pl-11 pr-4 text-[15px] text-ink outline-none transition placeholder:text-faint focus:border-brand-900 focus:ring-4 focus:ring-brand-400/25 aria-invalid:border-danger'
          aria-invalid={error ? true : undefined}
        />
      </div>

      {error && (
        <p role='alert' className='mt-2 text-sm text-danger'>
          {error}
        </p>
      )}

      <ul className='mt-3 max-h-56 divide-y divide-line overflow-y-auto rounded-xl border border-line'>
        {isLoading ? (
          <li className='px-4 py-3 text-muted'>Loading customers...</li>
        ) : loadError ? (
          <li className='px-4 py-3 text-danger'>{loadError.message}</li>
        ) : customers && customers.length > 0 ? (
          customers.map((customer) => (
            <li key={customer.id}>
              <button type='button' onClick={() => onSelect(customer)} className='w-full px-4 py-3 text-left transition hover:bg-field focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-900'>
                <span className='block font-semibold wrap-anywhere'>{customer.name}</span>
                <span className='mt-0.5 block text-sm text-muted'>
                  {customer.phone ? `${customer.phone} · ` : ''}Balance {formatMoney(customer.balance)}
                </span>
              </button>
            </li>
          ))
        ) : (
          <li className='px-4 py-3 text-muted'>{search.trim() ? 'No customers match your search.' : 'No customers yet.'}</li>
        )}
      </ul>

      {adding ? (
        <div className='mt-4 rounded-xl border border-line p-4'>
          <div className='grid gap-3'>
            <div>
              <label htmlFor='new-customer-name' className='block text-sm font-semibold text-muted'>
                Name
              </label>
              <input
                id='new-customer-name'
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder='e.g. Ama Mensah'
                className='mt-2 h-12 w-full min-w-0 rounded-lg border border-line bg-field px-4 text-[15px] text-ink outline-none transition placeholder:text-faint focus:border-brand-900 focus:ring-4 focus:ring-brand-400/25'
              />
            </div>
            <div>
              <label htmlFor='new-customer-phone' className='block text-sm font-semibold text-muted'>
                Phone
              </label>
              <input
                id='new-customer-phone'
                type='tel'
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder='0244123456'
                className='mt-2 h-12 w-full min-w-0 rounded-lg border border-line bg-field px-4 text-[15px] text-ink outline-none transition placeholder:text-faint focus:border-brand-900 focus:ring-4 focus:ring-brand-400/25'
              />
            </div>
          </div>
          {(formError || createError) && (
            <p role='alert' className='mt-3 text-sm text-danger'>
              {formError ?? createError?.message}
            </p>
          )}
          <div className='mt-4 flex gap-3'>
            <button type='button' disabled={creating} onClick={submitNewCustomer} className={PRIMARY_BUTTON_CLASS}>
              {creating ? 'Adding...' : 'Add customer'}
            </button>
            <button type='button' disabled={creating} onClick={() => setAdding(false)} className={SECONDARY_BUTTON_CLASS}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          type='button'
          onClick={() => setAdding(true)}
          className='mt-3 inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-brand-900'
        >
          <PlusIcon aria-hidden className='size-5' /> New customer
        </button>
      )}
    </div>
  );
}
