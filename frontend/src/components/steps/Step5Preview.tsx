import { useWizardStore } from '@/store/wizardStore';
import { Button } from '@/components/ui/Button';
import { BannerPreview } from './BannerPreview';
import { Eye } from 'lucide-react';

export function Step5Preview() {
  const { selectedTemplate, generatedImage, contentInputs, styleInputs, setStep } = useWizardStore();

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-brand-sage-dark flex items-center justify-center gap-2">
          <Eye size={22} /> Preview
        </h2>
        <p className="text-sm text-brand-neutral mt-1">
          Here's how your ad will look. Go back to adjust anything.
        </p>
      </div>

      <BannerPreview
        template={selectedTemplate}
        generatedImage={generatedImage}
        content={contentInputs}
        style={styleInputs}
        className="w-full"
      />

      {/* Detail summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Template', value: selectedTemplate?.name ?? '—' },
          { label: 'Palette', value: styleInputs.color_palette },
          { label: 'Font', value: styleInputs.font_preset },
          { label: 'Dimensions', value: `${selectedTemplate?.width ?? 1500}×${selectedTemplate?.height ?? 500}` },
        ].map(item => (
          <div key={item.label} className="p-3 bg-brand-cream rounded-lg border border-brand-beige text-center">
            <p className="text-xs text-gray-400">{item.label}</p>
            <p className="text-sm font-medium text-brand-sage-dark capitalize mt-0.5">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="flex justify-between">
        <Button variant="secondary" onClick={() => setStep(4)}>← Back to Styling</Button>
        <Button onClick={() => setStep(6)}>Variations →</Button>
      </div>
    </div>
  );
}
