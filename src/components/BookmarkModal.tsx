'use client';

import { useState, useEffect } from 'react';
import { X, Trash2, Palette, Loader2 } from 'lucide-react';
import ColorPicker from './ColorPicker';
import { DEFAULT_COLORS, Bookmark, Folder } from '@/types';

interface BookmarkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (url: string, memo: string, color: string, ogpImage: string | null, folderId: string | null) => Promise<void>;
  onUpdate?: (id: string, updates: Partial<Pick<Bookmark, 'url' | 'memo' | 'color' | 'folderId'>>) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  editingBookmark?: Bookmark | null;
  folders: Folder[];
  customColors: string[];
  onSaveCustomColor: (color: string) => void;
  onRemoveCustomColor: (color: string) => void;
}

export default function BookmarkModal({
  isOpen,
  onClose,
  onSave,
  onUpdate,
  onDelete,
  editingBookmark,
  folders,
  customColors,
  onSaveCustomColor,
  onRemoveCustomColor,
}: BookmarkModalProps) {
  const [url, setUrl] = useState('');
  const [memo, setMemo] = useState('');
  const [color, setColor] = useState(DEFAULT_COLORS[0]);
  const [folderId, setFolderId] = useState<string | null>(null);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetchingOgp, setFetchingOgp] = useState(false);
  const [ogpImage, setOgpImage] = useState<string | null>(null);

  useEffect(() => {
    if (editingBookmark) {
      setUrl(editingBookmark.url);
      setMemo(editingBookmark.memo);
      setColor(editingBookmark.color);
      setFolderId(editingBookmark.folderId);
      setOgpImage(editingBookmark.ogpImage);
    } else {
      setUrl('');
      setMemo('');
      setColor(DEFAULT_COLORS[0]);
      setFolderId(null);
      setOgpImage(null);
    }
  }, [editingBookmark, isOpen]);

  const fetchOgpImage = async (targetUrl: string) => {
    if (!targetUrl) return;

    setFetchingOgp(true);
    try {
      const response = await fetch('/api/ogp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: targetUrl }),
      });

      if (response.ok) {
        const data = await response.json();
        setOgpImage(data.image);
      }
    } catch (error) {
      console.error('Failed to fetch OGP image:', error);
    } finally {
      setFetchingOgp(false);
    }
  };

  const handleUrlBlur = () => {
    if (url && !editingBookmark) {
      fetchOgpImage(url);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingBookmark && onUpdate) {
        await onUpdate(editingBookmark.id, { url, memo, color, folderId });
      } else {
        await onSave(url, memo, color, ogpImage, folderId);
      }
      onClose();
    } catch (error) {
      console.error('Failed to save bookmark:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (editingBookmark && onDelete) {
      setLoading(true);
      try {
        await onDelete(editingBookmark.id);
        onClose();
      } catch (error) {
        console.error('Failed to delete bookmark:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-40">
        <div className="bg-white rounded-lg p-6 w-full max-w-lg mx-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-800">
              {editingBookmark ? 'Edit Bookmark' : 'Add Bookmark'}
            </h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {/* URL Input */}
            <div className="mb-4">
              <label htmlFor="url" className="block text-gray-700 text-sm font-medium mb-2">
                URL
              </label>
              <input
                type="url"
                id="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onBlur={handleUrlBlur}
                placeholder="https://example.com"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                required
              />
            </div>

            {/* OGP Preview */}
            {fetchingOgp && (
              <div className="mb-4 flex items-center justify-center py-8 bg-gray-100 rounded-lg">
                <Loader2 className="animate-spin text-gray-500" size={24} />
                <span className="ml-2 text-gray-500">Fetching image...</span>
              </div>
            )}
            {ogpImage && !fetchingOgp && (
              <div className="mb-4">
                <img
                  src={ogpImage}
                  alt="Preview"
                  className="w-full h-40 object-cover rounded-lg"
                />
              </div>
            )}

            {/* Memo Input */}
            <div className="mb-4">
              <label htmlFor="memo" className="block text-gray-700 text-sm font-medium mb-2">
                Memo
              </label>
              <textarea
                id="memo"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="Add a memo..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 resize-none"
              />
            </div>

            {/* Folder Select */}
            <div className="mb-4">
              <label htmlFor="folder" className="block text-gray-700 text-sm font-medium mb-2">
                Folder
              </label>
              <select
                id="folder"
                value={folderId || ''}
                onChange={(e) => setFolderId(e.target.value || null)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
              >
                <option value="">No Folder</option>
                {folders.map((folder) => (
                  <option key={folder.id} value={folder.id}>
                    {folder.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Color Preview & Actions */}
            <div className="flex items-center gap-4 mb-6">
              <div
                className="w-10 h-10 rounded-lg border border-gray-300"
                style={{ backgroundColor: color }}
              />
              <button
                type="button"
                onClick={() => setShowColorPicker(true)}
                className="flex items-center gap-2 text-gray-700 hover:text-gray-900"
              >
                <Palette size={20} />
                <span>Change Color</span>
              </button>

              {editingBookmark && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="flex items-center gap-2 text-red-600 hover:text-red-700 ml-auto"
                >
                  <Trash2 size={20} />
                  <span>Delete</span>
                </button>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !url}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Saving...' : editingBookmark ? 'Update Bookmark' : 'Add Bookmark'}
            </button>
          </form>
        </div>
      </div>

      {showColorPicker && (
        <ColorPicker
          selectedColor={color}
          customColors={customColors}
          onSelectColor={(newColor) => {
            setColor(newColor);
            setShowColorPicker(false);
          }}
          onSaveCustomColor={onSaveCustomColor}
          onRemoveCustomColor={onRemoveCustomColor}
          onClose={() => setShowColorPicker(false)}
        />
      )}
    </>
  );
}
