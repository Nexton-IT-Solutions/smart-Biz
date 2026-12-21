import type { ComponentProps, ComponentType, ReactNode, SVGProps } from 'react';
import { CONTROL_CLASS, LABEL_CLASS } from '../ui/formStyles';
import FieldError from './FieldError';

interface TextFieldProps extends ComponentProps<'input'> {
  id: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  error?: string;
  // something to show inside the right edge, like the show password button
  trailing?: ReactNode;
}

export default function TextField({ id, label, icon: Icon, error, trailing, ...inputProps }: TextFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div className='min-w-0'>
      <label htmlFor={id} className={LABEL_CLASS}>
        {label}
      </label>
      <div className='relative mt-2'>
        <Icon aria-hidden className='pointer-events-none absolute left-4 top-3.5 size-5 text-faint' />
        <input
          id={id}
          className={`${CONTROL_CLASS} ${trailing ? 'pr-12' : ''}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          {...inputProps}
        />
        {trailing}
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  );
}
