import { create } from 'zustand';
import type { ImageInputs, ContentInputs, StyleInputs, GeneratedImage, Template } from '@/types';

interface WizardState {
  step: number;
  imageInputs: ImageInputs;
  generatedImage: GeneratedImage | null;
  selectedTemplate: Template | null;
  contentInputs: ContentInputs;
  styleInputs: StyleInputs;
  generateVariations: boolean;
  creativeId: number | null;

  setStep: (step: number) => void;
  setImageInputs: (inputs: Partial<ImageInputs>) => void;
  setGeneratedImage: (image: GeneratedImage | null) => void;
  setSelectedTemplate: (template: Template | null) => void;
  setContentInputs: (inputs: Partial<ContentInputs>) => void;
  setStyleInputs: (inputs: Partial<StyleInputs>) => void;
  setGenerateVariations: (v: boolean) => void;
  setCreativeId: (id: number | null) => void;
  reset: () => void;
}

const defaultImageInputs: ImageInputs = {
  header_theme: '',
  product_category: '',
  mood: '',
  subject_description: '',
  background_imagery: '',
  dominant_colors: '',
  additional_notes: '',
};

const defaultContentInputs: ContentInputs = {
  headline: '',
  body_text: '',
  discount: '',
  discount_code: '',
  cta_text: 'Shop Now',
  cta_url: '',
  brand_footer: 'Brought to you by Bloom Wellness',
};

const defaultStyleInputs: StyleInputs = {
  color_palette: 'brand_default',
  custom_colors: {},
  font_preset: 'elegant',
};

export const useWizardStore = create<WizardState>((set) => ({
  step: 1,
  imageInputs: defaultImageInputs,
  generatedImage: null,
  selectedTemplate: null,
  contentInputs: defaultContentInputs,
  styleInputs: defaultStyleInputs,
  generateVariations: false,
  creativeId: null,

  setStep: (step) => set({ step }),
  setImageInputs: (inputs) => set((s) => ({ imageInputs: { ...s.imageInputs, ...inputs } })),
  setGeneratedImage: (generatedImage) => set({ generatedImage }),
  setSelectedTemplate: (selectedTemplate) => set({ selectedTemplate }),
  setContentInputs: (inputs) => set((s) => ({ contentInputs: { ...s.contentInputs, ...inputs } })),
  setStyleInputs: (inputs) => set((s) => ({ styleInputs: { ...s.styleInputs, ...inputs } })),
  setGenerateVariations: (generateVariations) => set({ generateVariations }),
  setCreativeId: (creativeId) => set({ creativeId }),
  reset: () => set({
    step: 1,
    imageInputs: defaultImageInputs,
    generatedImage: null,
    selectedTemplate: null,
    contentInputs: defaultContentInputs,
    styleInputs: defaultStyleInputs,
    generateVariations: false,
    creativeId: null,
  }),
}));
