import type { ComponentProps } from 'react';

interface OtpInputProps extends Omit<ComponentProps<'input'>, 'value' | 'onChange'> {
  value: string;
  onChange: (value: string) => void;
}

// one input, not six boxes: pasting and the phone's code suggestion just work
export default function OtpInput({ value, onChange, ...inputProps }: OtpInputProps) {
  return (
    <input
      type='text'
      inputMode='numeric'
      autoComplete='one-time-code'
      placeholder='000000'
      value={value}
      onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, 6))}
      className='mt-2 h-14 w-full rounded-lg border border-line bg-field text-center text-2xl font-semibold tracking-[0.5em] outline-none placeholder:text-faint focus:border-brand-900 focus:ring-4 focus:ring-brand-400/25 aria-invalid:border-danger'
      {...inputProps}
    />
  );
}
