'use client';

import { useState } from 'react';
import { Trash2, Palette, ExternalLink } from 'lucide-react';
import ColorPicker from './ColorPicker';
import { Bookmark } from '@/types';

interface BookmarkCardProps {
  bookmark: Bookmark;
  customColors: string[];
  onUpdateColor: (id: string, color: string) => void;
  onDelete: (id: string) => void;
  onEdit: (bookmark: Bookmark) => void;
  onSaveCustomColor: (color: string) => void;
  onRemoveCustomColor: (color: string) => void;
}

export default function BookmarkCard({
  bookmark,
  customColors,
  onUpdateColor,
  onDelete,
  onEdit,
  onSaveCustomColor,
  onRemoveCustomColor,
}: BookmarkCardProps) {
  const [showColorPicker, setShowColorPicker] = useState(false);

  const truncatedMemo = bookmark.memo.length > 15
    ? bookmark.memo.substring(0, 15) + '...'
    : bookmark.memo;

  const handleOpenUrl = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(bookmark.url, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      <div
        className="bg-white rounded-lg shadow-md overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
        onClick={() => onEdit(bookmark)}
      >
        {/* OGP Image */}
        <div className="relative h-40 bg-gray-200">
          {bookmark.ogpImage ? (
            <img
              src={bookmark.ogpImage}
              alt=""
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              <ExternalLink size={48} />
            </div>
          )}
          <button
            onClick={handleOpenUrl}
            className="absolute top-2 right-2 bg-white/90 hover:bg-white p-2 rounded-full shadow"
          >
            <ExternalLink size={16} className="text-gray-700" />
          </button>
        </div>

        {/* Memo Area */}
        <div
          className="p-3 min-h-[60px]"
          style={{ backgroundColor: bookmark.color }}
        >
          <p className="text-white text-sm font-medium truncate">
            {truncatedMemo || 'No memo'}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center gap-4 py-2 bg-gray-50">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(bookmark.id);
            }}
            className="text-gray-500 hover:text-red-600 p-2"
            title="Delete"
          >
            <span role="img" aria-label="Delete">🗑️</span>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowColorPicker(true);
            }}
            className="text-gray-500 hover:text-blue-600 p-2"
            title="Change Color"
          >
            <span role="img" aria-label="Color">🖍️</span>
          </button>
        </div>
      </div>

      {showColorPicker && (
        <ColorPicker
          selectedColor={bookmark.color}
          customColors={customColors}
          onSelectColor={(color) => {
            onUpdateColor(bookmark.id, color);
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
