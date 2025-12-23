'use client';

import { useState } from 'react';
import { Trash2, RotateCcw, CheckSquare, Square, ExternalLink } from 'lucide-react';
import { Bookmark } from '@/types';

interface TrashTabProps {
  trashedBookmarks: Bookmark[];
  onRestore: (ids: string[]) => Promise<void>;
  onPermanentDelete: (ids: string[]) => Promise<void>;
}

export default function TrashTab({
  trashedBookmarks,
  onRestore,
  onPermanentDelete,
}: TrashTabProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === trashedBookmarks.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(trashedBookmarks.map((b) => b.id)));
    }
  };

  const handleRestore = async () => {
    if (selectedIds.size === 0) return;
    setLoading(true);
    try {
      await onRestore(Array.from(selectedIds));
      setSelectedIds(new Set());
    } catch (error) {
      console.error('Failed to restore bookmarks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (selectedIds.size === 0) return;
    if (!confirm('Are you sure you want to permanently delete these bookmarks?')) return;

    setLoading(true);
    try {
      await onPermanentDelete(Array.from(selectedIds));
      setSelectedIds(new Set());
    } catch (error) {
      console.error('Failed to delete bookmarks:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDeletedDate = (date: Date | null) => {
    if (!date) return '';
    const daysLeft = Math.ceil((date.getTime() + 30 * 24 * 60 * 60 * 1000 - Date.now()) / (24 * 60 * 60 * 1000));
    return `${daysLeft} days left`;
  };

  if (trashedBookmarks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-500">
        <Trash2 size={48} className="mb-4 opacity-50" />
        <p>Trash is empty</p>
        <p className="text-sm mt-2">Deleted bookmarks will appear here for 30 days</p>
      </div>
    );
  }

  return (
    <div>
      {/* Action Bar */}
      <div className="flex items-center justify-between mb-4 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-4">
          <button
            onClick={toggleSelectAll}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
          >
            {selectedIds.size === trashedBookmarks.length ? (
              <CheckSquare size={20} />
            ) : (
              <Square size={20} />
            )}
            <span>{selectedIds.size === trashedBookmarks.length ? 'Deselect All' : 'Select All'}</span>
          </button>
          <span className="text-gray-500">
            {selectedIds.size} selected
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRestore}
            disabled={selectedIds.size === 0 || loading}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RotateCcw size={16} />
            <span>Restore</span>
          </button>
          <button
            onClick={handleDelete}
            disabled={selectedIds.size === 0 || loading}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Trash2 size={16} />
            <span>Delete Forever</span>
          </button>
        </div>
      </div>

      {/* Trashed Bookmarks Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {trashedBookmarks.map((bookmark) => (
          <div
            key={bookmark.id}
            className={`bg-white rounded-lg shadow-md overflow-hidden cursor-pointer transition-all ${
              selectedIds.has(bookmark.id) ? 'ring-2 ring-blue-500' : ''
            }`}
            onClick={() => toggleSelect(bookmark.id)}
          >
            {/* Selection Indicator */}
            <div className="absolute top-2 left-2 z-10">
              {selectedIds.has(bookmark.id) ? (
                <CheckSquare size={24} className="text-blue-500" />
              ) : (
                <Square size={24} className="text-gray-400" />
              )}
            </div>

            {/* OGP Image */}
            <div className="relative h-32 bg-gray-200">
              {bookmark.ogpImage ? (
                <img
                  src={bookmark.ogpImage}
                  alt=""
                  className="w-full h-full object-cover opacity-75"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <ExternalLink size={36} />
                </div>
              )}
              <div className="absolute top-2 left-2">
                {selectedIds.has(bookmark.id) ? (
                  <CheckSquare size={24} className="text-blue-500 bg-white rounded" />
                ) : (
                  <Square size={24} className="text-white bg-black/20 rounded" />
                )}
              </div>
            </div>

            {/* Memo Area */}
            <div
              className="p-3 min-h-[50px] opacity-75"
              style={{ backgroundColor: bookmark.color }}
            >
              <p className="text-white text-sm font-medium truncate">
                {bookmark.memo.length > 15
                  ? bookmark.memo.substring(0, 15) + '...'
                  : bookmark.memo || 'No memo'}
              </p>
            </div>

            {/* Info */}
            <div className="p-2 bg-gray-100 text-center">
              <p className="text-xs text-gray-500">
                {formatDeletedDate(bookmark.deletedAt)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
