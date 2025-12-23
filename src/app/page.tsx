'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthContext } from '@/components/AuthProvider';
import { useBookmarks } from '@/hooks/useBookmarks';
import { useFolders } from '@/hooks/useFolders';
import Header from '@/components/Header';
import FolderSidebar from '@/components/FolderSidebar';
import BookmarkCard from '@/components/BookmarkCard';
import BookmarkModal from '@/components/BookmarkModal';
import TrashTab from '@/components/TrashTab';
import { Bookmark } from '@/types';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const { user, appUser, loading: authLoading, signOut, saveCustomColor, removeCustomColor } = useAuthContext();
  const { bookmarks, trashedBookmarks, loading: bookmarksLoading, addBookmark, updateBookmark, moveToTrash, restoreMultiple, deleteMultiple } = useBookmarks(user?.uid);
  const { folders, addFolder, updateFolder, deleteFolder } = useFolders(user?.uid);

  const [activeTab, setActiveTab] = useState<'bookmarks' | 'trash'>('bookmarks');
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBookmark, setEditingBookmark] = useState<Bookmark | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [authLoading, user, router]);

  if (authLoading || bookmarksLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <Loader2 className="animate-spin text-blue-600" size={48} />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const filteredBookmarks = selectedFolderId
    ? bookmarks.filter((b) => b.folderId === selectedFolderId)
    : bookmarks;

  const handleAddBookmark = () => {
    setEditingBookmark(null);
    setIsModalOpen(true);
  };

  const handleEditBookmark = (bookmark: Bookmark) => {
    setEditingBookmark(bookmark);
    setIsModalOpen(true);
  };

  const handleSaveBookmark = async (
    url: string,
    memo: string,
    color: string,
    ogpImage: string | null,
    folderId: string | null
  ) => {
    await addBookmark(url, memo, color, ogpImage, folderId);
  };

  const handleUpdateBookmark = async (
    id: string,
    updates: Partial<Pick<Bookmark, 'url' | 'memo' | 'color' | 'folderId'>>
  ) => {
    await updateBookmark(id, updates);
  };

  const handleUpdateColor = async (id: string, color: string) => {
    await updateBookmark(id, { color });
  };

  const handleDeleteBookmark = async (id: string) => {
    await moveToTrash(id);
  };

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  const handleSaveCustomColor = async (color: string) => {
    await saveCustomColor(color);
  };

  const handleRemoveCustomColor = async (color: string) => {
    await removeCustomColor(color);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <Header
        displayName={user.displayName}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onAddBookmark={handleAddBookmark}
        onSignOut={handleSignOut}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Folder Sidebar */}
        {activeTab === 'bookmarks' && (
          <FolderSidebar
            folders={folders}
            selectedFolderId={selectedFolderId}
            onSelectFolder={setSelectedFolderId}
            onAddFolder={addFolder}
            onUpdateFolder={updateFolder}
            onDeleteFolder={deleteFolder}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          {activeTab === 'bookmarks' ? (
            <>
              {filteredBookmarks.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                  <p className="text-lg">No bookmarks yet</p>
                  <p className="text-sm mt-2">Click the + button to add your first bookmark</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {filteredBookmarks.map((bookmark) => (
                    <BookmarkCard
                      key={bookmark.id}
                      bookmark={bookmark}
                      customColors={appUser?.customColors || []}
                      onUpdateColor={handleUpdateColor}
                      onDelete={handleDeleteBookmark}
                      onEdit={handleEditBookmark}
                      onSaveCustomColor={handleSaveCustomColor}
                      onRemoveCustomColor={handleRemoveCustomColor}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <TrashTab
              trashedBookmarks={trashedBookmarks}
              onRestore={restoreMultiple}
              onPermanentDelete={deleteMultiple}
            />
          )}
        </main>
      </div>

      {/* Bookmark Modal */}
      <BookmarkModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingBookmark(null);
        }}
        onSave={handleSaveBookmark}
        onUpdate={handleUpdateBookmark}
        onDelete={handleDeleteBookmark}
        editingBookmark={editingBookmark}
        folders={folders}
        customColors={appUser?.customColors || []}
        onSaveCustomColor={handleSaveCustomColor}
        onRemoveCustomColor={handleRemoveCustomColor}
      />
    </div>
  );
}
