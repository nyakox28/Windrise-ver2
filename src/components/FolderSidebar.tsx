'use client';

import { useState } from 'react';
import { Folder as FolderIcon, Plus, Trash2, Edit2, Check, X, FolderOpen } from 'lucide-react';
import { Folder } from '@/types';

interface FolderSidebarProps {
  folders: Folder[];
  selectedFolderId: string | null;
  onSelectFolder: (folderId: string | null) => void;
  onAddFolder: (name: string) => Promise<void>;
  onUpdateFolder: (id: string, name: string) => Promise<void>;
  onDeleteFolder: (id: string) => Promise<void>;
}

export default function FolderSidebar({
  folders,
  selectedFolderId,
  onSelectFolder,
  onAddFolder,
  onUpdateFolder,
  onDeleteFolder,
}: FolderSidebarProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const handleAddFolder = async () => {
    if (!newFolderName.trim()) return;
    await onAddFolder(newFolderName.trim());
    setNewFolderName('');
    setIsAdding(false);
  };

  const handleUpdateFolder = async (id: string) => {
    if (!editingName.trim()) return;
    await onUpdateFolder(id, editingName.trim());
    setEditingId(null);
    setEditingName('');
  };

  const handleDeleteFolder = async (id: string) => {
    if (!confirm('Are you sure you want to delete this folder? Bookmarks in this folder will not be deleted.')) return;
    await onDeleteFolder(id);
    if (selectedFolderId === id) {
      onSelectFolder(null);
    }
  };

  return (
    <div className="w-64 bg-gray-50 border-r border-gray-200 h-full overflow-y-auto">
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800">Folders</h3>
          <button
            onClick={() => setIsAdding(true)}
            className="text-blue-600 hover:text-blue-700"
          >
            <Plus size={20} />
          </button>
        </div>

        {/* Add Folder Input */}
        {isAdding && (
          <div className="flex items-center gap-2 mb-4">
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Folder name"
              className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddFolder();
                if (e.key === 'Escape') setIsAdding(false);
              }}
            />
            <button
              onClick={handleAddFolder}
              className="text-green-600 hover:text-green-700"
            >
              <Check size={16} />
            </button>
            <button
              onClick={() => setIsAdding(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* All Bookmarks */}
        <button
          onClick={() => onSelectFolder(null)}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg mb-2 transition-colors ${
            selectedFolderId === null
              ? 'bg-blue-100 text-blue-700'
              : 'hover:bg-gray-100 text-gray-700'
          }`}
        >
          <FolderOpen size={18} />
          <span className="font-medium">All Bookmarks</span>
        </button>

        {/* Folder List */}
        <div className="space-y-1">
          {folders.map((folder) => (
            <div
              key={folder.id}
              className={`group flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                selectedFolderId === folder.id
                  ? 'bg-blue-100 text-blue-700'
                  : 'hover:bg-gray-100 text-gray-700'
              }`}
            >
              {editingId === folder.id ? (
                <div className="flex items-center gap-2 flex-1">
                  <input
                    type="text"
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleUpdateFolder(folder.id);
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                  />
                  <button
                    onClick={() => handleUpdateFolder(folder.id)}
                    className="text-green-600 hover:text-green-700"
                  >
                    <Check size={14} />
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <>
                  <button
                    onClick={() => onSelectFolder(folder.id)}
                    className="flex items-center gap-3 flex-1"
                  >
                    <FolderIcon size={18} />
                    <span className="truncate">{folder.name}</span>
                  </button>
                  <div className="hidden group-hover:flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingId(folder.id);
                        setEditingName(folder.name);
                      }}
                      className="text-gray-500 hover:text-blue-600 p-1"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteFolder(folder.id);
                      }}
                      className="text-gray-500 hover:text-red-600 p-1"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
