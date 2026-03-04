import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LayoutDashboard, Trash2, Tag as TagIcon, Plus, Filter, Star } from 'lucide-react';
import { listCreatives, listTags, bulkDeleteCreatives, createTag, deleteTag } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { CreativeCard } from './CreativeCard';
import type { Tag } from '@/types';

type FilterMode = 'all' | 'untagged' | 'favorites' | `tag:${number}`;

export function Dashboard() {
  const queryClient = useQueryClient();
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState('#4A7C59');
  const [showTagCreator, setShowTagCreator] = useState(false);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['creatives'] });
    setSelectedIds(new Set());
  };

  const creativesQuery = useQuery({
    queryKey: ['creatives', filterMode],
    queryFn: () => {
      if (filterMode === 'all') return listCreatives();
      if (filterMode === 'untagged') return listCreatives({ untagged: true });
      if (filterMode === 'favorites') return listCreatives({ is_favorite: true });
      const tagId = Number(filterMode.replace('tag:', ''));
      return listCreatives({ tag_id: tagId });
    },
  });

  const tagsQuery = useQuery({ queryKey: ['tags'], queryFn: listTags });
  const tags = tagsQuery.data ?? [];
  const creatives = creativesQuery.data?.creatives ?? [];

  const bulkDeleteMutation = useMutation({
    mutationFn: (payload: Parameters<typeof bulkDeleteCreatives>[0]) => bulkDeleteCreatives(payload),
    onSuccess: (data) => {
      alert(`Deleted ${data.deleted} creative(s)`);
      invalidate();
    },
  });

  const createTagMutation = useMutation({
    mutationFn: () => createTag({ name: newTagName.trim(), color: newTagColor }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      setNewTagName('');
      setShowTagCreator(false);
    },
  });

  const deleteTagMutation = useMutation({
    mutationFn: (id: number) => deleteTag(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tags'] }),
  });

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const selectAll = () => setSelectedIds(new Set(creatives.map(c => c.id)));
  const clearSelection = () => setSelectedIds(new Set());

  const handleBulkDelete = () => {
    if (selectedIds.size === 0) return;
    if (!confirm(`Delete ${selectedIds.size} selected creative(s)?`)) return;
    bulkDeleteMutation.mutate({ creative_ids: Array.from(selectedIds) });
  };

  const handleDeleteUntagged = () => {
    if (!confirm('Delete ALL untagged creatives? This cannot be undone.')) return;
    bulkDeleteMutation.mutate({ untagged_only: true });
  };

  const handleDeleteByTag = (tag: Tag) => {
    if (!confirm(`Delete ALL creatives tagged "${tag.name}"?`)) return;
    bulkDeleteMutation.mutate({ tag_id: tag.id });
  };

  return (
    <div className="min-h-screen bg-brand-cream">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <LayoutDashboard size={22} className="text-brand-sage" />
            <div>
              <h1 className="text-xl font-semibold text-brand-sage-dark">Creative Dashboard</h1>
              <p className="text-xs text-gray-400">{creativesQuery.data?.total ?? 0} creatives total</p>
            </div>
          </div>
        </div>

        <div className="flex gap-6">
          {/* Sidebar */}
          <aside className="w-52 shrink-0 space-y-4">
            {/* Filters */}
            <div className="bg-white rounded-xl border border-brand-beige-dark p-3 space-y-1">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 flex items-center gap-1"><Filter size={11} /> Filter</p>
              {([
                { label: 'All Creatives', mode: 'all' as FilterMode },
                { label: 'Untagged', mode: 'untagged' as FilterMode },
                { label: 'Favorites', mode: 'favorites' as FilterMode },
              ]).map(f => (
                <button
                  key={f.mode}
                  onClick={() => setFilterMode(f.mode)}
                  className={`w-full text-left text-xs px-2 py-1.5 rounded-lg transition-colors ${filterMode === f.mode ? 'bg-brand-sage text-white' : 'text-brand-neutral hover:bg-brand-beige'}`}
                >
                  {f.label === 'Favorites' && <Star size={11} className="inline mr-1" />}
                  {f.label}
                </button>
              ))}
              {/* Tag filters */}
              {tags.map(tag => (
                <button
                  key={tag.id}
                  onClick={() => setFilterMode(`tag:${tag.id}`)}
                  className={`w-full text-left text-xs px-2 py-1.5 rounded-lg flex items-center gap-2 transition-colors ${filterMode === `tag:${tag.id}` ? 'bg-brand-sage text-white' : 'text-brand-neutral hover:bg-brand-beige'}`}
                >
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: tag.color }} />
                  {tag.name}
                </button>
              ))}
            </div>

            {/* Tag management */}
            <div className="bg-white rounded-xl border border-brand-beige-dark p-3 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide flex items-center gap-1"><TagIcon size={11} /> Tags</p>
                <button onClick={() => setShowTagCreator(!showTagCreator)} className="text-brand-sage hover:text-brand-sage-dark">
                  <Plus size={14} />
                </button>
              </div>
              {showTagCreator && (
                <div className="space-y-2 pt-1">
                  <input
                    type="text"
                    value={newTagName}
                    onChange={e => setNewTagName(e.target.value)}
                    placeholder="Tag name"
                    className="w-full text-xs px-2 py-1 border border-brand-beige-dark rounded"
                  />
                  <div className="flex gap-2 items-center">
                    <input type="color" value={newTagColor} onChange={e => setNewTagColor(e.target.value)} className="w-6 h-6 rounded border-0" />
                    <button
                      onClick={() => createTagMutation.mutate()}
                      disabled={!newTagName.trim()}
                      className="text-xs px-2 py-1 bg-brand-sage text-white rounded disabled:opacity-50"
                    >
                      Add
                    </button>
                  </div>
                </div>
              )}
              {tags.map(tag => (
                <div key={tag.id} className="flex items-center gap-2 group">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: tag.color }} />
                  <span className="text-xs text-brand-neutral flex-1 truncate">{tag.name}</span>
                  <div className="hidden group-hover:flex gap-1">
                    <button onClick={() => handleDeleteByTag(tag)} className="text-red-400 hover:text-red-600 text-xs">✕</button>
                  </div>
                </div>
              ))}
            </div>

            {/* Bulk actions */}
            <div className="bg-white rounded-xl border border-brand-beige-dark p-3 space-y-2">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Bulk Actions</p>
              <Button
                variant="danger"
                size="sm"
                className="w-full text-xs"
                onClick={handleDeleteUntagged}
                loading={bulkDeleteMutation.isPending}
              >
                <Trash2 size={11} className="mr-1" /> Delete All Untagged
              </Button>
            </div>
          </aside>

          {/* Main grid */}
          <div className="flex-1 space-y-4">
            {/* Selection toolbar */}
            {selectedIds.size > 0 && (
              <div className="flex items-center gap-3 px-4 py-2 bg-brand-sage/10 border border-brand-sage/30 rounded-lg">
                <span className="text-sm font-medium text-brand-sage-dark">{selectedIds.size} selected</span>
                <Button size="sm" variant="secondary" onClick={clearSelection}>Deselect All</Button>
                <Button size="sm" variant="danger" onClick={handleBulkDelete} loading={bulkDeleteMutation.isPending}>
                  <Trash2 size={12} className="mr-1" /> Delete Selected
                </Button>
              </div>
            )}

            {/* Select all */}
            {creatives.length > 0 && (
              <div className="flex items-center gap-3">
                <button onClick={selectAll} className="text-xs text-brand-sage hover:underline">Select All</button>
                {selectedIds.size > 0 && <button onClick={clearSelection} className="text-xs text-gray-400 hover:underline">Clear</button>}
              </div>
            )}

            {creativesQuery.isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-48 bg-white animate-pulse rounded-xl border border-brand-beige-dark" />
                ))}
              </div>
            ) : creatives.length === 0 ? (
              <div className="text-center py-20 text-gray-400">
                <LayoutDashboard size={40} className="mx-auto mb-3 opacity-30" />
                <p className="font-medium">No creatives found</p>
                <p className="text-sm mt-1">Generate your first ad to get started</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {creatives.map(creative => (
                  <CreativeCard
                    key={creative.id}
                    creative={creative}
                    allTags={tags}
                    selected={selectedIds.has(creative.id)}
                    onToggleSelect={() => toggleSelect(creative.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
