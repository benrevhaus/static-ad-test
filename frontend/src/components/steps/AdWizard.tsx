import { useWizardStore } from '@/store/wizardStore';
import { StepIndicator } from '@/components/ui/StepIndicator';
import { Step1ImageGeneration } from './Step1ImageGeneration';
import { Step2TemplateSelection } from './Step2TemplateSelection';
import { Step3ContentInput } from './Step3ContentInput';
import { Step4Styling } from './Step4Styling';
import { Step5Preview } from './Step5Preview';
import { Step6Variations } from './Step6Variations';
import { Step7Export } from './Step7Export';
import { RotateCcw } from 'lucide-react';

const STEPS: Record<number, React.ReactNode> = {
  1: <Step1ImageGeneration />,
  2: <Step2TemplateSelection />,
  3: <Step3ContentInput />,
  4: <Step4Styling />,
  5: <Step5Preview />,
  6: <Step6Variations />,
  7: <Step7Export />,
};

export function AdWizard() {
  const { step, reset } = useWizardStore();

  return (
    <div className="min-h-screen bg-brand-cream py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Step indicator */}
        <div className="bg-white rounded-2xl border border-brand-beige-dark px-6 py-4 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-sm font-semibold text-brand-sage-dark">
              Step {step} of 7
            </h1>
            <button
              onClick={() => { if (confirm('Start over? All progress will be lost.')) reset(); }}
              className="flex items-center gap-1 text-xs text-gray-400 hover:text-brand-neutral transition-colors"
            >
              <RotateCcw size={12} /> Start over
            </button>
          </div>
          <StepIndicator currentStep={step} />
        </div>

        {/* Step content */}
        <div className="bg-white rounded-2xl border border-brand-beige-dark p-6 shadow-sm">
          {STEPS[step]}
        </div>
      </div>
    </div>
  );
}
