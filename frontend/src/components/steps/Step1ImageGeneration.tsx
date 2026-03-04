import { useState } from 'react';
import { Sparkles, AlertCircle, RefreshCw } from 'lucide-react';
import { useWizardStore } from '@/store/wizardStore';
import { generateImage } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { MOOD_OPTIONS, CATEGORY_OPTIONS } from '@/types';

export function Step1ImageGeneration() {
  const { imageInputs, setImageInputs, setGeneratedImage, setStep } = useWizardStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await generateImage(imageInputs);
      setGeneratedImage(result);
      setStep(2);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Image generation failed. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const canGenerate = imageInputs.header_theme || imageInputs.product_category || imageInputs.mood;

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-semibold text-brand-sage-dark">Generate Your Image</h2>
        <p className="text-sm text-brand-neutral mt-1">
          Fill in the details below. Our AI pipeline will craft a brand-aligned image for your ad.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-medium text-sm">Generation failed</p>
            <p className="text-xs mt-1">{error}</p>
          </div>
          <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-600">✕</button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Campaign Theme / Header"
          placeholder="e.g. Summer Serenity Sale"
          value={imageInputs.header_theme}
          onChange={e => setImageInputs({ header_theme: e.target.value })}
        />

        <div className="space-y-1">
          <label className="block text-sm font-medium text-brand-neutral">Product Category</label>
          <select
            value={imageInputs.product_category}
            onChange={e => setImageInputs({ product_category: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-brand-beige-dark text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-sage focus:border-brand-sage"
          >
            <option value="">Select category…</option>
            {CATEGORY_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium text-brand-neutral">Mood</label>
          <div className="flex flex-wrap gap-2">
            {MOOD_OPTIONS.map(m => (
              <button
                key={m}
                onClick={() => setImageInputs({ mood: m })}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all capitalize ${
                  imageInputs.mood === m
                    ? 'bg-brand-sage text-white border-brand-sage'
                    : 'bg-white text-brand-neutral border-brand-beige-dark hover:border-brand-sage'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <Input
          label="Dominant Colors"
          placeholder="e.g. soft sage, warm cream, gold accents"
          value={imageInputs.dominant_colors}
          onChange={e => setImageInputs({ dominant_colors: e.target.value })}
        />
      </div>

      <Textarea
        label="Subject Description"
        placeholder="e.g. A woman in a white linen robe holding a lavender essential oil bottle, eyes closed in serenity"
        rows={3}
        value={imageInputs.subject_description}
        onChange={e => setImageInputs({ subject_description: e.target.value })}
      />

      <Textarea
        label="Background Imagery"
        placeholder="e.g. Soft-focus lush green botanical garden, morning mist, natural light streaming through leaves"
        rows={3}
        value={imageInputs.background_imagery}
        onChange={e => setImageInputs({ background_imagery: e.target.value })}
      />

      <Textarea
        label="Additional Notes (optional)"
        placeholder="e.g. Include a marble surface, ensure the oil dropper is visible, no text in image"
        rows={2}
        value={imageInputs.additional_notes}
        onChange={e => setImageInputs({ additional_notes: e.target.value })}
      />

      <div className="bg-brand-cream rounded-lg p-4 text-xs text-brand-neutral border border-brand-beige">
        <p className="font-medium mb-1 flex items-center gap-1"><Sparkles size={12} /> How it works</p>
        <p>Your inputs are merged into a master brand prompt → Claude refines it into a Canva-optimized image prompt → Canva generates your image.</p>
      </div>

      <div className="flex justify-end">
        <Button size="lg" onClick={handleGenerate} loading={loading} disabled={!canGenerate}>
          <Sparkles size={16} className="mr-2" />
          {loading ? 'Generating…' : 'Generate Image'}
        </Button>
      </div>
    </div>
  );
}
