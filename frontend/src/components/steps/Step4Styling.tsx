import { useWizardStore } from '@/store/wizardStore';
import { Button } from '@/components/ui/Button';
import { COLOR_PALETTES, FONT_PRESETS } from '@/types';
import { clsx } from 'clsx';

export function Step4Styling() {
  const { styleInputs, setStyleInputs, setStep } = useWizardStore();

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-brand-sage-dark">Brand Styling</h2>
        <p className="text-sm text-brand-neutral mt-1">Choose a color palette and font style.</p>
      </div>

      {/* Color Palettes */}
      <div>
        <h3 className="text-sm font-semibold text-brand-neutral mb-3">Color Palette</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {COLOR_PALETTES.map(palette => (
            <button
              key={palette.id}
              onClick={() => setStyleInputs({ color_palette: palette.id, custom_colors: {} })}
              className={clsx(
                'p-3 rounded-xl border-2 text-left transition-all',
                styleInputs.color_palette === palette.id
                  ? 'border-brand-sage bg-brand-cream'
                  : 'border-brand-beige-dark hover:border-brand-sage'
              )}
            >
              <div className="flex gap-1.5 mb-2">
                {palette.colors.map((color, i) => (
                  <div
                    key={i}
                    style={{ backgroundColor: color }}
                    className="w-6 h-6 rounded-full border border-white/50 shadow-sm"
                  />
                ))}
              </div>
              <p className="text-xs font-medium text-brand-sage-dark">{palette.label}</p>
              {palette.id === 'brand_default' && (
                <span className="text-xs text-brand-sage">⭐ Default</span>
              )}
            </button>
          ))}

          {/* Custom palette */}
          <button
            onClick={() => setStyleInputs({ color_palette: 'custom' })}
            className={clsx(
              'p-3 rounded-xl border-2 text-left transition-all border-dashed',
              styleInputs.color_palette === 'custom'
                ? 'border-brand-sage bg-brand-cream'
                : 'border-brand-beige-dark hover:border-brand-sage'
            )}
          >
            <div className="flex gap-1.5 mb-2">
              {['primary', 'secondary', 'accent', 'background'].map((key) => (
                <input
                  key={key}
                  type="color"
                  value={styleInputs.custom_colors[key] ?? '#4A7C59'}
                  onChange={e => setStyleInputs({
                    color_palette: 'custom',
                    custom_colors: { ...styleInputs.custom_colors, [key]: e.target.value }
                  })}
                  className="w-6 h-6 rounded-full border-0 cursor-pointer p-0"
                  onClick={e => e.stopPropagation()}
                />
              ))}
            </div>
            <p className="text-xs font-medium text-brand-sage-dark">Custom Palette</p>
            <p className="text-xs text-gray-400">Pick your colors</p>
          </button>
        </div>
      </div>

      {/* Font Presets */}
      <div>
        <h3 className="text-sm font-semibold text-brand-neutral mb-3">Typography</h3>
        <div className="flex flex-wrap gap-3">
          {FONT_PRESETS.map(font => (
            <button
              key={font.id}
              onClick={() => setStyleInputs({ font_preset: font.id })}
              className={clsx(
                'px-4 py-3 rounded-xl border-2 text-left min-w-[140px] transition-all',
                styleInputs.font_preset === font.id
                  ? 'border-brand-sage bg-brand-cream'
                  : 'border-brand-beige-dark hover:border-brand-sage'
              )}
            >
              <p
                className="text-base mb-1"
                style={{
                  fontFamily: font.id === 'elegant' ? 'Georgia, serif'
                    : font.id === 'soft' ? 'Palatino, serif' : 'Inter, sans-serif'
                }}
              >
                Aa Bb
              </p>
              <p className="text-xs font-medium text-brand-sage-dark">{font.label}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-between">
        <Button variant="secondary" onClick={() => setStep(3)}>← Back</Button>
        <Button onClick={() => setStep(5)}>Preview →</Button>
      </div>
    </div>
  );
}
