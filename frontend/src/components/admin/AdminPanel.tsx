import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Shield, Save, Plus, ChevronDown, ChevronUp, Upload } from 'lucide-react';
import { listPromptConfigs, updatePromptConfig, createPromptConfig, ingestTemplates } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import type { PromptConfig } from '@/types';

export function AdminPanel() {
  const queryClient = useQueryClient();
  const [selectedConfig, setSelectedConfig] = useState<PromptConfig | null>(null);
  const [editTemplate, setEditTemplate] = useState('');
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [newConfigOpen, setNewConfigOpen] = useState(false);
  const [ingestJson, setIngestJson] = useState('');
  const [ingestResult, setIngestResult] = useState<string | null>(null);

  const { data: configs, isLoading } = useQuery({
    queryKey: ['prompt-configs'],
    queryFn: listPromptConfigs,
  });

  const updateMutation = useMutation({
    mutationFn: () => updatePromptConfig(selectedConfig!.id, {
      master_prompt_template: editTemplate,
      name: editName,
      description: editDesc,
    }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['prompt-configs'] }),
  });

  const createMutation = useMutation({
    mutationFn: () => createPromptConfig({
      name: editName,
      master_prompt_template: editTemplate,
      description: editDesc,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prompt-configs'] });
      setNewConfigOpen(false);
    },
  });

  const ingestMutation = useMutation({
    mutationFn: () => {
      const templates = JSON.parse(ingestJson);
      return ingestTemplates(Array.isArray(templates) ? templates : [templates]);
    },
    onSuccess: (data) => setIngestResult(`✓ Ingested ${data.ingested} template(s)`),
    onError: () => setIngestResult('✗ Invalid JSON or ingestion error'),
  });

  const selectConfig = (config: PromptConfig) => {
    setSelectedConfig(config);
    setEditTemplate(config.master_prompt_template);
    setEditName(config.name);
    setEditDesc(config.description ?? '');
    setNewConfigOpen(false);
  };

  return (
    <div className="min-h-screen bg-brand-cream">
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center gap-3 mb-2">
          <Shield size={22} className="text-brand-sage" />
          <h1 className="text-xl font-semibold text-brand-sage-dark">Admin Panel</h1>
        </div>

        {/* Prompt Config Editor */}
        <div className="bg-white rounded-xl border border-brand-beige-dark overflow-hidden">
          <div className="px-6 py-4 border-b border-brand-beige flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-brand-sage-dark">Master Prompt Configuration</h2>
              <p className="text-xs text-gray-400 mt-0.5">Edit the master prompt template used for image generation</p>
            </div>
            <Button size="sm" variant="secondary" onClick={() => { setNewConfigOpen(!newConfigOpen); setSelectedConfig(null); setEditTemplate(''); setEditName(''); setEditDesc(''); }}>
              <Plus size={13} className="mr-1" /> New Config
            </Button>
          </div>

          <div className="flex">
            {/* Config list */}
            <div className="w-56 border-r border-brand-beige p-3 space-y-1">
              {isLoading ? (
                <div className="space-y-2">
                  {[1, 2].map(i => <div key={i} className="h-10 bg-brand-beige animate-pulse rounded" />)}
                </div>
              ) : (
                configs?.map(config => (
                  <button
                    key={config.id}
                    onClick={() => selectConfig(config)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors ${selectedConfig?.id === config.id ? 'bg-brand-sage text-white' : 'hover:bg-brand-beige text-brand-neutral'}`}
                  >
                    <p className="font-medium truncate">{config.name}</p>
                    <p className={`text-xs ${selectedConfig?.id === config.id ? 'text-white/70' : 'text-gray-400'}`}>v{config.version} {config.is_active ? '• active' : ''}</p>
                  </button>
                ))
              )}
            </div>

            {/* Editor */}
            <div className="flex-1 p-6 space-y-4">
              {selectedConfig || newConfigOpen ? (
                <>
                  <Input
                    label="Config Name"
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    placeholder="e.g. Default Master Prompt v2"
                  />
                  <Input
                    label="Description"
                    value={editDesc}
                    onChange={e => setEditDesc(e.target.value)}
                    placeholder="Brief description of this prompt config"
                  />
                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-brand-neutral">
                      Master Prompt Template
                    </label>
                    <p className="text-xs text-gray-400 mb-2">
                      Available variables: <code className="bg-brand-beige px-1 rounded">{'{header_theme}'}</code>{' '}
                      <code className="bg-brand-beige px-1 rounded">{'{product_category}'}</code>{' '}
                      <code className="bg-brand-beige px-1 rounded">{'{mood}'}</code>{' '}
                      <code className="bg-brand-beige px-1 rounded">{'{subject_description}'}</code>{' '}
                      <code className="bg-brand-beige px-1 rounded">{'{background_imagery}'}</code>{' '}
                      <code className="bg-brand-beige px-1 rounded">{'{dominant_colors}'}</code>{' '}
                      <code className="bg-brand-beige px-1 rounded">{'{additional_notes}'}</code>
                    </p>
                    <textarea
                      rows={14}
                      value={editTemplate}
                      onChange={e => setEditTemplate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-brand-beige-dark text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-sage font-mono resize-y"
                    />
                  </div>
                  <div className="flex justify-end gap-3">
                    <Button
                      onClick={() => selectedConfig ? updateMutation.mutate() : createMutation.mutate()}
                      loading={updateMutation.isPending || createMutation.isPending}
                    >
                      <Save size={14} className="mr-2" />
                      {selectedConfig ? `Save (v${(selectedConfig.version ?? 0) + 1})` : 'Create Config'}
                    </Button>
                  </div>
                  {(updateMutation.isSuccess || createMutation.isSuccess) && (
                    <p className="text-xs text-brand-sage text-right">✓ Saved successfully</p>
                  )}
                </>
              ) : (
                <div className="flex items-center justify-center h-48 text-gray-400">
                  <p className="text-sm">Select a config to edit, or create a new one</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Template Ingestion */}
        <div className="bg-white rounded-xl border border-brand-beige-dark overflow-hidden">
          <div className="px-6 py-4 border-b border-brand-beige">
            <h2 className="font-semibold text-brand-sage-dark flex items-center gap-2">
              <Upload size={16} /> Template Ingestion
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">Paste JSON from an external system to ingest templates</p>
          </div>
          <div className="p-6 space-y-4">
            <div className="text-xs text-brand-neutral bg-brand-cream rounded-lg p-3 border border-brand-beige">
              <p className="font-medium mb-1">Expected JSON format:</p>
              <pre className="text-xs overflow-x-auto">{`[
  {
    "name": "My Template",
    "category": "promo",
    "width": 1500,
    "height": 500,
    "thumbnail_url": "https://...",
    "layout_config": { "style": "classic" },
    "source": "external-system"
  }
]`}</pre>
            </div>
            <Textarea
              label="Template JSON"
              rows={6}
              value={ingestJson}
              onChange={e => setIngestJson(e.target.value)}
              placeholder='[{ "name": "Template Name", "category": "promo", ... }]'
            />
            <div className="flex items-center gap-3">
              <Button onClick={() => ingestMutation.mutate()} loading={ingestMutation.isPending} disabled={!ingestJson.trim()}>
                Ingest Templates
              </Button>
              {ingestResult && <p className="text-sm text-brand-sage">{ingestResult}</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
