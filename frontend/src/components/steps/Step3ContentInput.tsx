import { useWizardStore } from '@/store/wizardStore';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';

const CHAR_LIMIT_BADGE = ({ current, max }: { current: number; max: number }) => (
  <span className={`text-xs ${current > max ? 'text-red-500 font-semibold' : 'text-gray-400'}`}>
    {current}/{max}
  </span>
);

export function Step3ContentInput() {
  const { contentInputs, setContentInputs, setStep } = useWizardStore();

  const headlineOver = contentInputs.headline.length > 50;
  const bodyOver = contentInputs.body_text.length > 150;
  const discountOver = parseFloat(contentInputs.discount) > 50;

  const canContinue = !headlineOver && !bodyOver && !discountOver;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-brand-sage-dark">Ad Content</h2>
        <p className="text-sm text-brand-neutral mt-1">Fill in your copy. Character limits are enforced.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1">
          <div className="flex justify-between items-center">
            <label className="text-sm font-medium text-brand-neutral">Headline</label>
            <CHAR_LIMIT_BADGE current={contentInputs.headline.length} max={50} />
          </div>
          <input
            type="text"
            maxLength={55}
            placeholder="e.g. Discover Pure Serenity"
            value={contentInputs.headline}
            onChange={e => setContentInputs({ headline: e.target.value })}
            className={`w-full px-3 py-2 rounded-lg border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-sage ${
              headlineOver ? 'border-red-400' : 'border-brand-beige-dark focus:border-brand-sage'
            }`}
          />
          {headlineOver && <p className="text-xs text-red-500">Headline must be 50 characters or fewer</p>}
        </div>

        <Input
          label="CTA Text"
          placeholder="e.g. Shop Now"
          value={contentInputs.cta_text}
          onChange={e => setContentInputs({ cta_text: e.target.value })}
        />

        <div className="space-y-1">
          <div className="flex justify-between items-center">
            <label className="text-sm font-medium text-brand-neutral">Body Copy</label>
            <CHAR_LIMIT_BADGE current={contentInputs.body_text.length} max={150} />
          </div>
          <textarea
            maxLength={160}
            rows={3}
            placeholder="e.g. Experience the healing power of nature with our premium essential oils collection."
            value={contentInputs.body_text}
            onChange={e => setContentInputs({ body_text: e.target.value })}
            className={`w-full px-3 py-2 rounded-lg border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-sage resize-none ${
              bodyOver ? 'border-red-400' : 'border-brand-beige-dark focus:border-brand-sage'
            }`}
          />
          {bodyOver && <p className="text-xs text-red-500">Body must be 150 characters or fewer</p>}
        </div>

        <Input
          label="CTA URL"
          type="url"
          placeholder="https://yourstore.com/collection"
          value={contentInputs.cta_url}
          onChange={e => setContentInputs({ cta_url: e.target.value })}
        />

        <div className="space-y-1">
          <div className="flex justify-between items-center">
            <label className="text-sm font-medium text-brand-neutral">Discount %</label>
            {discountOver && <span className="text-xs text-red-500">Max 50%</span>}
          </div>
          <div className="flex gap-2 items-center">
            <input
              type="number"
              min={0}
              max={50}
              placeholder="20"
              value={contentInputs.discount}
              onChange={e => setContentInputs({ discount: e.target.value })}
              className={`w-24 px-3 py-2 rounded-lg border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-sage ${
                discountOver ? 'border-red-400' : 'border-brand-beige-dark'
              }`}
            />
            <span className="text-brand-neutral text-sm">%</span>
          </div>
        </div>

        <Input
          label="Discount Code"
          placeholder="e.g. SERENE20"
          value={contentInputs.discount_code}
          onChange={e => setContentInputs({ discount_code: e.target.value })}
        />
      </div>

      <Input
        label="Brand Footer Text"
        placeholder="e.g. Brought to you by Bloom Wellness"
        value={contentInputs.brand_footer}
        onChange={e => setContentInputs({ brand_footer: e.target.value })}
      />

      <div className="flex justify-between">
        <Button variant="secondary" onClick={() => setStep(2)}>← Back</Button>
        <Button onClick={() => setStep(4)} disabled={!canContinue}>Continue →</Button>
      </div>
    </div>
  );
}
