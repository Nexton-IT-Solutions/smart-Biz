import { EyeIcon, EyeSlashIcon, LockClosedIcon } from '@heroicons/react/24/outline';
import { useState, type ComponentProps } from 'react';
import TextField from './TextField';

interface PasswordFieldProps extends ComponentProps<'input'> {
  id: string;
  label: string;
  error?: string;
}

export default function PasswordField(props: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);
  const ToggleIcon = isVisible ? EyeSlashIcon : EyeIcon;

  return (
    <TextField
      {...props}
      type={isVisible ? 'text' : 'password'}
      icon={LockClosedIcon}
      trailing={
        <button
          type='button'
          onClick={() => setIsVisible(!isVisible)}
          aria-label={isVisible ? 'Hide password' : 'Show password'}
          className='absolute right-0.5 top-0.5 flex size-11 items-center justify-center rounded-md text-faint hover:text-ink focus-visible:outline-2 focus-visible:outline-brand-900'
        >
          <ToggleIcon aria-hidden className='size-5' />
        </button>
      }
    />
  );
}
