import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Lock, LayoutTemplate } from 'lucide-react';
import { listTemplates } from '@/lib/api';
import { useWizardStore } from '@/store/wizardStore';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import type { Template } from '@/types';

const CATEGORIES = ['all', 'seasonal', 'promo', 'product-focused', 'social', 'general'];

export function Step2TemplateSelection() {
  const { selectedTemplate, setSelectedTemplate, setStep, generatedImage } = useWizardStore();
  const [activeCategory, setActiveCategory] = useState('all');
  const [customW, setCustomW] = useState(1500);
  const [customH, setCustomH] = useState(500);

  const { data, isLoading } = useQuery({
    queryKey: ['templates', activeCategory],
    queryFn: () => listTemplates(activeCategory === 'all' ? undefined : activeCategory),
  });

  const templates = data?.templates ?? [];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-brand-sage-dark">Choose a Template</h2>
        <p className="text-sm text-brand-neutral mt-1">
          Layouts are locked. Select a template to apply your content.
        </p>
      </div>

      {generatedImage?.canva_image_url && (
        <div className="flex items-center gap-4 p-4 bg-brand-cream rounded-lg border border-brand-beige">
          <img
            src={generatedImage.canva_image_url}
            alt="Generated"
            className="w-32 h-12 object-cover rounded border border-brand-beige-dark"
          />
          <div className="text-xs text-brand-neutral">
            <p className="font-medium">Generated image ready</p>
            <p className="text-gray-400 mt-0.5 line-clamp-1">{generatedImage.claude_refined_prompt}</p>
          </div>
        </div>
      )}

      {/* Category filter */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border capitalize transition-all ${
              activeCategory === cat
                ? 'bg-brand-sage text-white border-brand-sage'
                : 'bg-white text-brand-neutral border-brand-beige-dark hover:border-brand-sage'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-32 bg-brand-beige animate-pulse rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {templates.map(t => (
            <TemplateCard
              key={t.id}
              template={t}
              selected={selectedTemplate?.id === t.id}
              onSelect={() => setSelectedTemplate(t)}
            />
          ))}
        </div>
      )}

      {/* Custom dimensions */}
      <div className="flex items-center gap-3 p-4 bg-brand-cream rounded-lg border border-brand-beige">
        <span className="text-sm font-medium text-brand-neutral">Custom dimensions:</span>
        <input
          type="number"
          value={customW}
          onChange={e => setCustomW(Number(e.target.value))}
          className="w-20 px-2 py-1 text-sm border border-brand-beige-dark rounded"
        />
        <span className="text-brand-neutral">×</span>
        <input
          type="number"
          value={customH}
          onChange={e => setCustomH(Number(e.target.value))}
          className="w-20 px-2 py-1 text-sm border border-brand-beige-dark rounded"
        />
        <span className="text-xs text-gray-400">px</span>
      </div>

      <div className="flex justify-between">
        <Button variant="secondary" onClick={() => setStep(1)}>← Back</Button>
        <Button onClick={() => setStep(3)} disabled={!selectedTemplate}>
          Continue →
        </Button>
      </div>
    </div>
  );
}

function TemplateCard({ template, selected, onSelect }: { template: Template; selected: boolean; onSelect: () => void }) {
  return (
    <Card selected={selected} onClick={onSelect} className="cursor-pointer p-3">
      <div className="relative">
        {template.thumbnail_url ? (
          <img
            src={template.thumbnail_url}
            alt={template.name}
            className="w-full h-16 object-cover rounded-lg bg-brand-beige"
          />
        ) : (
          <div className="w-full h-16 bg-brand-beige rounded-lg flex items-center justify-center">
            <LayoutTemplate size={24} className="text-brand-neutral" />
          </div>
        )}
        <span className="absolute top-1 right-1 bg-white/90 rounded p-0.5">
          <Lock size={10} className="text-brand-neutral" />
        </span>
      </div>
      <div className="mt-2">
        <p className="text-xs font-semibold text-brand-sage-dark truncate">{template.name}</p>
        <p className="text-xs text-gray-400">{template.width}×{template.height}</p>
        <span className="inline-block mt-1 px-1.5 py-0.5 bg-brand-beige rounded text-xs text-brand-neutral capitalize">
          {template.category}
        </span>
      </div>
    </Card>
  );
}
