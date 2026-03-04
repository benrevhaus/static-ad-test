import axios from 'axios';
import type { Creative, GeneratedImage, Tag, Template, PromptConfig, Variation } from '@/types';

const api = axios.create({ baseURL: '/api/v1' });

// Images
export const generateImage = (data: object) =>
  api.post<GeneratedImage>('/images/generate', data).then(r => r.data);

export const getImage = (id: number) =>
  api.get<GeneratedImage>(`/images/${id}`).then(r => r.data);

// Templates
export const listTemplates = (category?: string) =>
  api.get<{ templates: Template[]; total: number }>('/templates', { params: { category } }).then(r => r.data);

export const createTemplate = (data: object) =>
  api.post<Template>('/templates', data).then(r => r.data);

// Creatives
export const listCreatives = (params?: { tag_id?: number; untagged?: boolean; is_favorite?: boolean }) =>
  api.get<{ creatives: Creative[]; total: number }>('/creatives', { params }).then(r => r.data);

export const createCreative = (data: object) =>
  api.post<Creative>('/creatives', data).then(r => r.data);

export const updateCreative = (id: number, data: object) =>
  api.patch<Creative>(`/creatives/${id}`, data).then(r => r.data);

export const deleteCreative = (id: number) =>
  api.delete(`/creatives/${id}`);

export const bulkDeleteCreatives = (data: { creative_ids?: number[]; tag_id?: number; untagged_only?: boolean }) =>
  api.post<{ deleted: number }>('/creatives/bulk-delete', data).then(r => r.data);

export const addTagToCreative = (creativeId: number, tagId: number) =>
  api.post<Creative>(`/creatives/${creativeId}/tags/${tagId}`).then(r => r.data);

export const removeTagFromCreative = (creativeId: number, tagId: number) =>
  api.delete<Creative>(`/creatives/${creativeId}/tags/${tagId}`).then(r => r.data);

export const getVariations = (creativeId: number) =>
  api.get<Variation[]>(`/creatives/${creativeId}/variations`).then(r => r.data);

export const exportCreativeImage = (id: number) =>
  api.post<{ export_url: string }>(`/creatives/${id}/export/image`).then(r => r.data);

export const exportCreativePdf = (id: number) =>
  api.post<{ export_url: string }>(`/creatives/${id}/export/pdf`).then(r => r.data);

// Tags
export const listTags = () =>
  api.get<Tag[]>('/tags').then(r => r.data);

export const createTag = (data: { name: string; color?: string }) =>
  api.post<Tag>('/tags', data).then(r => r.data);

export const deleteTag = (id: number) =>
  api.delete(`/tags/${id}`);

// Admin
export const listPromptConfigs = () =>
  api.get<PromptConfig[]>('/admin/prompt-configs').then(r => r.data);

export const updatePromptConfig = (id: number, data: object) =>
  api.patch<PromptConfig>(`/admin/prompt-configs/${id}`, data).then(r => r.data);

export const createPromptConfig = (data: object) =>
  api.post<PromptConfig>('/admin/prompt-configs', data).then(r => r.data);

export const ingestTemplates = (templates: object[]) =>
  api.post<{ ingested: number }>('/admin/templates/ingest', templates).then(r => r.data);
