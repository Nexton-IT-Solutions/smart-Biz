import { useEffect, useState } from 'react';
import { LINK_CLASS } from '../../../components/ui/formStyles';

// the backend allows one code per minute
const COOLDOWN_MS = 60_000;

interface ResendCountdownProps {
  email: string;
  sentAt?: number;
  resend: (email: string, options: { onSuccess: () => void }) => void;
  isLoading: boolean;
}

export default function ResendCountdown({ email, sentAt, resend, isLoading }: ResendCountdownProps) {
  const [readyAt, setReadyAt] = useState(sentAt ? sentAt + COOLDOWN_MS : 0);
  const [now, setNow] = useState(() => Date.now());
  // worked out from the clock, so it stays right if the phone sleeps
  const secondsLeft = Math.max(0, Math.ceil((readyAt - now) / 1000));

  useEffect(() => {
    if (secondsLeft === 0) return;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  function handleResend() {
    resend(email, {
      onSuccess: () => {
        setNow(Date.now());
        setReadyAt(Date.now() + COOLDOWN_MS);
      },
    });
  }

  return (
    <p className='text-center text-sm text-muted'>
      Didn't get it?{' '}
      {secondsLeft > 0 ? (
        <span>Send a new code in {secondsLeft}s</span>
      ) : (
        <button type='button' onClick={handleResend} disabled={isLoading} className={`min-h-11 ${LINK_CLASS}`}>
          {isLoading ? 'Sending...' : 'Send a new code'}
        </button>
      )}
    </p>
  );
}
