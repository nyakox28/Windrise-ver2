'use client';

import { Plus, LogOut, Bookmark, Trash2 } from 'lucide-react';

interface HeaderProps {
  displayName: string | null;
  activeTab: 'bookmarks' | 'trash';
  onTabChange: (tab: 'bookmarks' | 'trash') => void;
  onAddBookmark: () => void;
  onSignOut: () => void;
}

export default function Header({
  displayName,
  activeTab,
  onTabChange,
  onAddBookmark,
  onSignOut,
}: HeaderProps) {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="flex items-center justify-between px-6 py-4">
        {/* Logo & Title */}
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-blue-600">Windrise</h1>
        </div>

        {/* Tabs */}
        <nav className="flex items-center gap-1">
          <button
            onClick={() => onTabChange('bookmarks')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'bookmarks'
                ? 'bg-blue-100 text-blue-700'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Bookmark size={18} />
            <span>Bookmarks</span>
          </button>
          <button
            onClick={() => onTabChange('trash')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'trash'
                ? 'bg-blue-100 text-blue-700'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Trash2 size={18} />
            <span>Trash</span>
          </button>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-4">
          {activeTab === 'bookmarks' && (
            <button
              onClick={onAddBookmark}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus size={18} />
              <span>Add</span>
            </button>
          )}

          <div className="flex items-center gap-3">
            <span className="text-gray-600 text-sm">{displayName || 'User'}</span>
            <button
              onClick={onSignOut}
              className="text-gray-500 hover:text-gray-700 p-2"
              title="Sign Out"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
