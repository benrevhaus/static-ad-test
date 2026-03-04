import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Heart, Trash2, Tag as TagIcon, Download } from 'lucide-react';
import type { Creative, Tag } from '@/types';
import { updateCreative, deleteCreative, addTagToCreative, removeTagFromCreative } from '@/lib/api';
import { clsx } from 'clsx';

interface CreativeCardProps {
  creative: Creative;
  allTags: Tag[];
  selected: boolean;
  onToggleSelect: () => void;
}

export function CreativeCard({ creative, allTags, selected, onToggleSelect }: CreativeCardProps) {
  const queryClient = useQueryClient();
  const [showTagMenu, setShowTagMenu] = useState(false);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['creatives'] });

  const favMutation = useMutation({
    mutationFn: () => updateCreative(creative.id, { is_favorite: !creative.is_favorite }),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteCreative(creative.id),
    onSuccess: invalidate,
  });

  const addTagMutation = useMutation({
    mutationFn: (tagId: number) => addTagToCreative(creative.id, tagId),
    onSuccess: () => { invalidate(); setShowTagMenu(false); },
  });

  const removeTagMutation = useMutation({
    mutationFn: (tagId: number) => removeTagFromCreative(creative.id, tagId),
    onSuccess: invalidate,
  });

  const taggedIds = new Set(creative.tags.map(t => t.id));
  const imageUrl = `https://placehold.co/${creative.width}x${creative.height}/e8e0d5/4A7C59?text=${encodeURIComponent(creative.headline ?? 'Ad')}`;

  return (
    <div className={clsx('relative bg-white rounded-xl border transition-all overflow-hidden group', selected ? 'border-brand-sage ring-2 ring-brand-sage' : 'border-brand-beige-dark hover:border-brand-sage hover:shadow-sm')}>
      {/* Select checkbox */}
      <div className="absolute top-2 left-2 z-10">
        <input
          type="checkbox"
          checked={selected}
          onChange={onToggleSelect}
          className="w-4 h-4 accent-brand-sage"
        />
      </div>

      {/* Banner image */}
      <div className="aspect-[3/1] bg-brand-beige overflow-hidden">
        <img src={imageUrl} alt={creative.headline ?? 'Creative'} className="w-full h-full object-cover" />
      </div>

      <div className="p-3 space-y-2">
        {/* Title + fav */}
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-medium text-brand-sage-dark line-clamp-1">{creative.headline || 'Untitled'}</p>
          <button onClick={() => favMutation.mutate()} className="shrink-0">
            <Heart
              size={15}
              className={creative.is_favorite ? 'fill-red-400 text-red-400' : 'text-gray-300 hover:text-red-400'}
            />
          </button>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1">
          {creative.tags.map(tag => (
            <span
              key={tag.id}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium text-white"
              style={{ backgroundColor: tag.color }}
            >
              {tag.name}
              <button onClick={() => removeTagMutation.mutate(tag.id)} className="hover:opacity-70">×</button>
            </span>
          ))}
          {creative.tags.length === 0 && (
            <span className="text-xs text-gray-400 italic">No tags</span>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-1">
          <div className="relative">
            <button
              onClick={() => setShowTagMenu(!showTagMenu)}
              className="flex items-center gap-1 px-2 py-1 text-xs text-brand-neutral border border-brand-beige-dark rounded hover:border-brand-sage transition-colors"
            >
              <TagIcon size={11} /> Tag
            </button>
            {showTagMenu && (
              <div className="absolute bottom-full left-0 mb-1 w-40 bg-white border border-brand-beige-dark rounded-lg shadow-lg z-20 py-1">
                {allTags.map(tag => (
                  <button
                    key={tag.id}
                    onClick={() => taggedIds.has(tag.id) ? removeTagMutation.mutate(tag.id) : addTagMutation.mutate(tag.id)}
                    className="flex items-center gap-2 w-full px-3 py-1.5 text-xs hover:bg-brand-beige text-left"
                  >
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: tag.color }} />
                    {tag.name}
                    {taggedIds.has(tag.id) && <span className="ml-auto text-brand-sage">✓</span>}
                  </button>
                ))}
                {allTags.length === 0 && <p className="px-3 py-1.5 text-xs text-gray-400">No tags created yet</p>}
              </div>
            )}
          </div>

          <button
            onClick={() => { if (confirm('Delete this creative?')) deleteMutation.mutate(); }}
            className="flex items-center gap-1 px-2 py-1 text-xs text-red-500 border border-red-200 rounded hover:bg-red-50 transition-colors ml-auto"
          >
            <Trash2 size={11} />
          </button>
        </div>
      </div>
    </div>
  );
}
