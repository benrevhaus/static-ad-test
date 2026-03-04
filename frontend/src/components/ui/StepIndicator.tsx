import { clsx } from 'clsx';
import { Check } from 'lucide-react';

const STEPS = [
  { num: 1, label: 'Image' },
  { num: 2, label: 'Template' },
  { num: 3, label: 'Content' },
  { num: 4, label: 'Style' },
  { num: 5, label: 'Preview' },
  { num: 6, label: 'Variations' },
  { num: 7, label: 'Export' },
];

interface StepIndicatorProps {
  currentStep: number;
}

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-center gap-1 flex-wrap">
      {STEPS.map((step, i) => {
        const done = currentStep > step.num;
        const active = currentStep === step.num;
        return (
          <div key={step.num} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={clsx(
                  'w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all',
                  done ? 'bg-brand-sage text-white' : active ? 'bg-brand-sage text-white ring-4 ring-brand-sage/20' : 'bg-brand-beige text-brand-neutral'
                )}
              >
                {done ? <Check size={14} /> : step.num}
              </div>
              <span className={clsx('text-xs mt-1 hidden sm:block', active ? 'text-brand-sage font-medium' : 'text-gray-400')}>
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={clsx('w-6 sm:w-10 h-0.5 mx-1 mb-4', done ? 'bg-brand-sage' : 'bg-brand-beige-dark')} />
            )}
          </div>
        );
      })}
    </div>
  );
}
