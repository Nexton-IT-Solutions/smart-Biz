import { CheckCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LINK_CLASS } from '../../../components/ui/formStyles';

export interface OnboardingStep {
  id: string;
  label: string;
  detail: string;
  done: boolean;
  href: string;
  cta: string;
}

interface OnboardingChecklistProps {
  userId: string;
  steps: OnboardingStep[];
}

// the new owner's first steps; dismissing it is remembered for this user
export default function OnboardingChecklist({ userId, steps }: OnboardingChecklistProps) {
  const storageKey = `smartbiz-onboarding-hidden:${userId}`;
  const [hidden, setHidden] = useState(() => {
    try {
      return sessionStorage.getItem(storageKey) === '1' || localStorage.getItem(storageKey) === '1';
    } catch {
      return false;
    }
  });

  if (hidden || steps.every((step) => step.done)) return null;

  function dismiss() {
    setHidden(true);
    try {
      localStorage.setItem(storageKey, '1');
    } catch {
      // storage unavailable: hiding for this visit is enough
    }
  }

  return (
    <section aria-label='Getting started' className='mt-6 rounded-2xl border border-brand-400/40 bg-brand-400/10 p-5'>
      <div className='flex items-center justify-between gap-3'>
        <h2 className='font-extrabold'>Get started</h2>
        <button
          type='button'
          onClick={dismiss}
          aria-label='Dismiss getting started'
          className='grid size-9 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-brand-400/20 hover:text-ink focus-visible:outline-2 focus-visible:outline-brand-900'
        >
          <XMarkIcon aria-hidden className='size-5' />
        </button>
      </div>

      <ul className='mt-3 divide-y divide-brand-400/20'>
        {steps.map((step) => (
          <li key={step.id} className='flex items-center gap-3 py-3'>
            {step.done ? (
              <CheckCircleIcon aria-hidden className='size-7 shrink-0 text-brand-700' />
            ) : (
              <span aria-hidden className='grid size-7 shrink-0 place-items-center rounded-full border-2 border-brand-400 text-sm font-extrabold text-brand-700'>
                {steps.filter((candidate) => !candidate.done).indexOf(step) + 1}
              </span>
            )}
            <div className='min-w-0 flex-1'>
              <p className={`font-semibold ${step.done ? 'text-muted line-through' : ''}`}>{step.label}</p>
              <p className='text-sm text-muted'>{step.detail}</p>
            </div>
            {!step.done && (
              <Link to={step.href} className={`${LINK_CLASS} shrink-0`}>
                {step.cta}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
