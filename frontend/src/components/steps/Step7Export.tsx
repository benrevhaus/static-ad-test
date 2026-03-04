import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Download, FileImage, FileText, CheckCircle, PlusCircle, LayoutDashboard } from 'lucide-react';
import { useWizardStore } from '@/store/wizardStore';
import { createCreative, exportCreativeImage, exportCreativePdf } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { BannerPreview } from './BannerPreview';
import { useNavigate } from 'react-router-dom';

export function Step7Export() {
  const { selectedTemplate, generatedImage, contentInputs, styleInputs, generateVariations, reset } = useWizardStore();
  const [creativeId, setCreativeId] = useState<number | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const navigate = useNavigate();

  const saveMutation = useMutation({
    mutationFn: async () => {
      const creative = await createCreative({
        template_id: selectedTemplate?.id,
        generated_image_id: generatedImage?.id,
        headline: contentInputs.headline,
        body_text: contentInputs.body_text,
        discount: contentInputs.discount,
        discount_code: contentInputs.discount_code,
        cta_text: contentInputs.cta_text,
        cta_url: contentInputs.cta_url,
        brand_footer: contentInputs.brand_footer,
        color_palette: styleInputs.color_palette,
        custom_colors: styleInputs.custom_colors,
        font_preset: styleInputs.font_preset,
        width: selectedTemplate?.width ?? 1500,
        height: selectedTemplate?.height ?? 500,
        generate_variations: generateVariations,
      });
      setCreativeId(creative.id);
      return creative;
    },
  });

  const exportImageMutation = useMutation({
    mutationFn: async () => {
      if (!creativeId) return;
      const result = await exportCreativeImage(creativeId);
      setImageUrl(result.export_url);
      return result;
    },
  });

  const exportPdfMutation = useMutation({
    mutationFn: async () => {
      if (!creativeId) return;
      const result = await exportCreativePdf(creativeId);
      setPdfUrl(result.export_url);
      return result;
    },
  });

  const saved = !!creativeId;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-brand-sage-dark">Export Your Ad</h2>
        <p className="text-sm text-brand-neutral mt-1">
          Save your creative then download as Image or PDF.
        </p>
      </div>

      {/* Final preview */}
      <BannerPreview
        template={selectedTemplate}
        generatedImage={generatedImage}
        content={contentInputs}
        style={styleInputs}
        className="w-full"
      />

      {/* Save first */}
      {!saved ? (
        <div className="flex justify-center">
          <Button
            size="lg"
            onClick={() => saveMutation.mutate()}
            loading={saveMutation.isPending}
          >
            <CheckCircle size={16} className="mr-2" />
            Save Creative to Dashboard
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-2 text-brand-sage">
            <CheckCircle size={18} />
            <p className="text-sm font-medium">Creative saved! (ID: {creativeId})</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Export Image */}
            <div className="p-4 bg-brand-cream rounded-xl border border-brand-beige text-center space-y-3">
              <FileImage size={32} className="mx-auto text-brand-sage" />
              <p className="font-medium text-brand-sage-dark">Download as Image</p>
              <p className="text-xs text-gray-400">High-res PNG file</p>
              {imageUrl ? (
                <a
                  href={imageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-brand-sage text-white rounded-lg text-sm font-medium hover:bg-brand-sage-dark transition-colors"
                >
                  <Download size={14} /> Download PNG
                </a>
              ) : (
                <Button
                  variant="secondary"
                  onClick={() => exportImageMutation.mutate()}
                  loading={exportImageMutation.isPending}
                >
                  Generate PNG
                </Button>
              )}
            </div>

            {/* Export PDF */}
            <div className="p-4 bg-brand-cream rounded-xl border border-brand-beige text-center space-y-3">
              <FileText size={32} className="mx-auto text-brand-gold" />
              <p className="font-medium text-brand-sage-dark">Download as PDF</p>
              <p className="text-xs text-gray-400">Print-ready PDF format</p>
              {pdfUrl ? (
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-brand-gold text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
                >
                  <Download size={14} /> Download PDF
                </a>
              ) : (
                <Button
                  variant="secondary"
                  onClick={() => exportPdfMutation.mutate()}
                  loading={exportPdfMutation.isPending}
                >
                  Generate PDF
                </Button>
              )}
            </div>
          </div>

          {/* Next actions */}
          <div className="flex justify-center gap-3 pt-4">
            <Button variant="secondary" onClick={() => navigate('/dashboard')}>
              <LayoutDashboard size={15} className="mr-1.5" /> View Dashboard
            </Button>
            <Button onClick={() => { reset(); }}>
              <PlusCircle size={15} className="mr-1.5" /> Create New Ad
            </Button>
          </div>
        </div>
      )}

      {!saved && (
        <div className="flex justify-start">
          <Button variant="secondary" onClick={() => { /* go back to step 6 */ }}>← Back</Button>
        </div>
      )}
    </div>
  );
}
