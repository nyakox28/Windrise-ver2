'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  Timestamp,
  orderBy,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Bookmark } from '@/types';

export function useBookmarks(userId: string | undefined) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [trashedBookmarks, setTrashedBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId || !db) {
      setBookmarks([]);
      setTrashedBookmarks([]);
      setLoading(false);
      return;
    }

    const bookmarksRef = collection(db, 'bookmarks');

    // Active bookmarks (not deleted)
    const activeQuery = query(
      bookmarksRef,
      where('userId', '==', userId),
      where('deletedAt', '==', null),
      orderBy('createdAt', 'desc')
    );

    // Trashed bookmarks (deleted within 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const trashQuery = query(
      bookmarksRef,
      where('userId', '==', userId),
      where('deletedAt', '>=', Timestamp.fromDate(thirtyDaysAgo)),
      orderBy('deletedAt', 'desc')
    );

    const unsubscribeActive = onSnapshot(activeQuery, (snapshot) => {
      const items: Bookmark[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        items.push({
          id: docSnap.id,
          url: data.url,
          memo: data.memo,
          ogpImage: data.ogpImage,
          color: data.color,
          folderId: data.folderId,
          userId: data.userId,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
          deletedAt: null,
        });
      });
      setBookmarks(items);
      setLoading(false);
    });

    const unsubscribeTrash = onSnapshot(trashQuery, (snapshot) => {
      const items: Bookmark[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        items.push({
          id: docSnap.id,
          url: data.url,
          memo: data.memo,
          ogpImage: data.ogpImage,
          color: data.color,
          folderId: data.folderId,
          userId: data.userId,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
          deletedAt: data.deletedAt?.toDate() || new Date(),
        });
      });
      setTrashedBookmarks(items);
    });

    return () => {
      unsubscribeActive();
      unsubscribeTrash();
    };
  }, [userId]);

  const addBookmark = useCallback(
    async (url: string, memo: string, color: string, ogpImage: string | null, folderId: string | null = null) => {
      if (!userId || !db) return;

      const now = Timestamp.now();
      await addDoc(collection(db, 'bookmarks'), {
        url,
        memo,
        ogpImage,
        color,
        folderId,
        userId,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      });
    },
    [userId]
  );

  const updateBookmark = useCallback(
    async (id: string, updates: Partial<Pick<Bookmark, 'url' | 'memo' | 'color' | 'folderId'>>) => {
      if (!db) return;
      const docRef = doc(db, 'bookmarks', id);
      await updateDoc(docRef, {
        ...updates,
        updatedAt: Timestamp.now(),
      });
    },
    []
  );

  const moveToTrash = useCallback(async (id: string) => {
    if (!db) return;
    const docRef = doc(db, 'bookmarks', id);
    await updateDoc(docRef, {
      deletedAt: Timestamp.now(),
    });
  }, []);

  const restoreFromTrash = useCallback(async (id: string) => {
    if (!db) return;
    const docRef = doc(db, 'bookmarks', id);
    await updateDoc(docRef, {
      deletedAt: null,
    });
  }, []);

  const permanentlyDelete = useCallback(async (id: string) => {
    if (!db) return;
    const docRef = doc(db, 'bookmarks', id);
    await deleteDoc(docRef);
  }, []);

  const restoreMultiple = useCallback(async (ids: string[]) => {
    await Promise.all(ids.map((id) => restoreFromTrash(id)));
  }, [restoreFromTrash]);

  const deleteMultiple = useCallback(async (ids: string[]) => {
    await Promise.all(ids.map((id) => permanentlyDelete(id)));
  }, [permanentlyDelete]);

  return {
    bookmarks,
    trashedBookmarks,
    loading,
    addBookmark,
    updateBookmark,
    moveToTrash,
    restoreFromTrash,
    permanentlyDelete,
    restoreMultiple,
    deleteMultiple,
  };
}
