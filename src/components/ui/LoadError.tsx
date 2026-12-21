import { SECONDARY_BUTTON_CLASS } from './formStyles';

export default function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className='mt-6'>
      <p className='text-danger'>{message}</p>
      <button type='button' onClick={onRetry} className={`${SECONDARY_BUTTON_CLASS} mt-3`}>
        Try again
      </button>
    </div>
  );
}
