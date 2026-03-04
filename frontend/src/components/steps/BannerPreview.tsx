import { clsx } from 'clsx';
import type { StyleInputs, ContentInputs, Template, GeneratedImage } from '@/types';
import { COLOR_PALETTES } from '@/types';

interface BannerPreviewProps {
  template: Template | null;
  generatedImage: GeneratedImage | null;
  content: ContentInputs;
  style: StyleInputs;
  className?: string;
}

export function BannerPreview({ template, generatedImage, content, style, className }: BannerPreviewProps) {
  const palette = COLOR_PALETTES.find(p => p.id === style.color_palette) ?? COLOR_PALETTES[0];
  const primaryColor = style.custom_colors?.primary ?? palette.colors[0];
  const bgColor = style.custom_colors?.background ?? palette.colors[2];
  const textColor = '#fff';

  const layout = (template?.layout_config as Record<string, string>) ?? {};
  const imageLeft = layout.image_position === 'left';
  const imageRight = layout.image_position === 'right';
  const imageBg = layout.image_position === 'background';
  const fontFamily = style.font_preset === 'elegant'
    ? 'Georgia, serif'
    : style.font_preset === 'soft'
    ? 'Palatino, serif'
    : 'Inter, sans-serif';

  const imageUrl = generatedImage?.canva_image_url ?? 'https://placehold.co/1500x500/e8e0d5/4A7C59?text=Your+Image';

  return (
    <div
      className={clsx('relative overflow-hidden rounded-xl shadow-lg', className)}
      style={{ background: bgColor, aspectRatio: `${template?.width ?? 1500} / ${template?.height ?? 500}` }}
    >
      {/* Background image */}
      {imageBg && (
        <img
          src={imageUrl}
          alt="Banner background"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ opacity: 0.5 }}
        />
      )}

      <div className={clsx('relative z-10 flex h-full', {
        'flex-row': imageLeft || imageRight,
        'flex-col items-center justify-center text-center p-6': imageBg || (!imageLeft && !imageRight),
      })}>
        {imageLeft && (
          <div className="w-1/2 h-full shrink-0">
            <img src={imageUrl} alt="Banner image" className="w-full h-full object-cover" />
          </div>
        )}

        {/* Text content */}
        <div
          className={clsx('flex flex-col justify-center gap-1 p-6', {
            'w-1/2': imageLeft || imageRight,
            'w-full': !imageLeft && !imageRight,
          })}
          style={{ fontFamily }}
        >
          {content.discount && (
            <span
              className="inline-block px-2 py-0.5 rounded text-xs font-bold self-start"
              style={{ background: primaryColor, color: '#fff' }}
            >
              {content.discount}% OFF
            </span>
          )}
          {content.headline && (
            <h2 className="font-bold leading-tight" style={{ color: primaryColor, fontSize: 'clamp(14px, 2.5vw, 32px)' }}>
              {content.headline}
            </h2>
          )}
          {content.body_text && (
            <p className="text-xs leading-relaxed opacity-80" style={{ color: imageBg ? '#fff' : '#4A4A4A', fontSize: 'clamp(9px, 1.2vw, 14px)' }}>
              {content.body_text}
            </p>
          )}
          {content.discount_code && (
            <p className="text-xs font-mono" style={{ color: primaryColor }}>
              Code: <strong>{content.discount_code}</strong>
            </p>
          )}
          {content.cta_text && (
            <button
              className="mt-2 px-4 py-1.5 rounded-lg text-xs font-semibold self-start transition-opacity hover:opacity-90"
              style={{ background: primaryColor, color: '#fff' }}
            >
              {content.cta_text}
            </button>
          )}
        </div>

        {imageRight && (
          <div className="w-1/2 h-full shrink-0">
            <img src={imageUrl} alt="Banner image" className="w-full h-full object-cover" />
          </div>
        )}
      </div>

      {/* Brand footer */}
      {content.brand_footer && (
        <div
          className="absolute bottom-0 left-0 right-0 px-4 py-1 text-center"
          style={{ background: `${primaryColor}CC`, color: '#fff' }}
        >
          <p style={{ fontSize: 'clamp(8px, 0.8vw, 11px)', fontFamily }}>{content.brand_footer}</p>
        </div>
      )}
    </div>
  );
}
