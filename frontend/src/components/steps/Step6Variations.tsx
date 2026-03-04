import { useState } from 'react';
import { useWizardStore } from '@/store/wizardStore';
import { Button } from '@/components/ui/Button';
import { BannerPreview } from './BannerPreview';
import { Shuffle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { listTemplates } from '@/lib/api';

export function Step6Variations() {
  const { selectedTemplate, generatedImage, contentInputs, styleInputs, setStep, setSelectedTemplate } = useWizardStore();
  const [generateVariations, setGenerateVariations] = useState(false);
  const [selectedVariation, setSelectedVariation] = useState<number | null>(null);

  const { data } = useQuery({
    queryKey: ['templates'],
    queryFn: () => listTemplates(),
    enabled: generateVariations,
  });

  const otherTemplates = (data?.templates ?? []).filter(t => t.id !== selectedTemplate?.id).slice(0, 4);

  const handleSelectVariation = (idx: number) => {
    setSelectedVariation(idx);
    if (otherTemplates[idx]) {
      setSelectedTemplate(otherTemplates[idx]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-brand-sage-dark flex items-center justify-center gap-2">
          <Shuffle size={22} /> Variations
        </h2>
        <p className="text-sm text-brand-neutral mt-1">
          Optionally render your content across other templates.
        </p>
      </div>

      <label className="flex items-center gap-3 p-4 bg-brand-cream rounded-xl border border-brand-beige cursor-pointer hover:border-brand-sage transition-all">
        <input
          type="checkbox"
          checked={generateVariations}
          onChange={e => setGenerateVariations(e.target.checked)}
          className="w-4 h-4 accent-brand-sage"
        />
        <div>
          <p className="text-sm font-medium text-brand-sage-dark">Generate Template Variations</p>
          <p className="text-xs text-gray-400 mt-0.5">Preview your content on up to 4 alternate templates</p>
        </div>
      </label>

      {generateVariations && (
        <div className="space-y-4">
          {/* Original */}
          <div>
            <p className="text-xs font-semibold text-brand-neutral mb-2 uppercase tracking-wide">Original</p>
            <BannerPreview
              template={selectedTemplate}
              generatedImage={generatedImage}
              content={contentInputs}
              style={styleInputs}
              className="w-full cursor-pointer ring-2 ring-brand-sage"
            />
          </div>

          {/* Variations */}
          {otherTemplates.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-brand-neutral mb-2 uppercase tracking-wide">Variations</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {otherTemplates.map((tmpl, i) => (
                  <div
                    key={tmpl.id}
                    onClick={() => handleSelectVariation(i)}
                    className={`cursor-pointer rounded-xl overflow-hidden border-2 transition-all ${
                      selectedVariation === i ? 'border-brand-sage ring-2 ring-brand-sage' : 'border-transparent hover:border-brand-sage/50'
                    }`}
                  >
                    <BannerPreview
                      template={tmpl}
                      generatedImage={generatedImage}
                      content={contentInputs}
                      style={styleInputs}
                    />
                    <p className="text-xs text-center py-1.5 bg-brand-beige text-brand-neutral">{tmpl.name}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedVariation !== null && (
            <p className="text-xs text-center text-brand-sage">
              ✓ Variation selected — "{otherTemplates[selectedVariation]?.name}" will be used for export
            </p>
          )}
        </div>
      )}

      <div className="flex justify-between">
        <Button variant="secondary" onClick={() => setStep(5)}>← Back</Button>
        <Button onClick={() => setStep(7)}>Proceed to Export →</Button>
      </div>
    </div>
  );
}
