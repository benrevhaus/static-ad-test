export interface Tag {
  id: number;
  name: string;
  color: string;
  created_at: string;
}

export interface Template {
  id: number;
  name: string;
  category: string;
  width: number;
  height: number;
  thumbnail_url: string | null;
  layout_config: Record<string, unknown>;
  is_active: boolean;
  source: string;
  created_at: string;
}

export interface GeneratedImage {
  id: number;
  status: 'pending' | 'processing' | 'complete' | 'error' | 'demo';
  canva_image_url: string | null;
  claude_refined_prompt: string | null;
  filled_master_prompt: string | null;
  error_message: string | null;
  created_at: string;
  header_theme?: string;
  product_category?: string;
  mood?: string;
  subject_description?: string;
  background_imagery?: string;
  dominant_colors?: string;
  additional_notes?: string;
}

export interface Creative {
  id: number;
  template_id: number | null;
  generated_image_id: number | null;
  headline: string | null;
  body_text: string | null;
  discount: string | null;
  discount_code: string | null;
  cta_text: string | null;
  cta_url: string | null;
  brand_footer: string | null;
  color_palette: string;
  custom_colors: Record<string, string>;
  font_preset: string;
  width: number;
  height: number;
  export_url_image: string | null;
  export_url_pdf: string | null;
  is_favorite: boolean;
  tags: Tag[];
  created_at: string;
}

export interface Variation {
  id: number;
  parent_creative_id: number;
  template_id: number | null;
  generated_image_id: number | null;
  variation_type: string;
  preview_url: string | null;
  export_url_image: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface PromptConfig {
  id: number;
  name: string;
  master_prompt_template: string;
  description: string | null;
  is_active: boolean;
  version: number;
  created_at: string;
  updated_at: string;
}

// Step-by-step wizard state
export interface ImageInputs {
  header_theme: string;
  product_category: string;
  mood: string;
  subject_description: string;
  background_imagery: string;
  dominant_colors: string;
  additional_notes: string;
}

export interface ContentInputs {
  headline: string;
  body_text: string;
  discount: string;
  discount_code: string;
  cta_text: string;
  cta_url: string;
  brand_footer: string;
}

export interface StyleInputs {
  color_palette: string;
  custom_colors: Record<string, string>;
  font_preset: string;
}

export const COLOR_PALETTES = [
  { id: 'brand_default', label: 'Brand Default', colors: ['#4A7C59', '#F5F0E8', '#D4C5A9', '#B8973E'] },
  { id: 'calming_sage', label: 'Calming Sage', colors: ['#7AAD8A', '#E8F0E9', '#C8DFD0', '#5A8F6A'] },
  { id: 'warm_neutrals', label: 'Warm Neutrals', colors: ['#C4A882', '#F5EDE0', '#E8D5BD', '#8B6E4E'] },
  { id: 'gold_luxury', label: 'Gold Luxury', colors: ['#B8973E', '#F9F3E3', '#E8D5A0', '#8B6E1E'] },
  { id: 'muted_earth', label: 'Muted Earth', colors: ['#8B7D6B', '#F0EBE3', '#D4C4B0', '#5C4F40'] },
] as const;

export const FONT_PRESETS = [
  { id: 'elegant', label: 'Elegant Serif' },
  { id: 'modern', label: 'Modern Sans' },
  { id: 'soft', label: 'Soft Script' },
] as const;

export const MOOD_OPTIONS = ['calming', 'luxurious', 'healing', 'energizing', 'grounding', 'refreshing'];
export const CATEGORY_OPTIONS = ['essential oils', 'diffusers', 'wellness kits', 'skincare', 'aromatherapy', 'supplements'];
