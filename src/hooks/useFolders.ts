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
import { Folder } from '@/types';

export function useFolders(userId: string | undefined) {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId || !db) {
      setFolders([]);
      setLoading(false);
      return;
    }

    const foldersRef = collection(db, 'folders');
    const foldersQuery = query(
      foldersRef,
      where('userId', '==', userId),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(foldersQuery, (snapshot) => {
      const items: Folder[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        items.push({
          id: docSnap.id,
          name: data.name,
          userId: data.userId,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        });
      });
      setFolders(items);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userId]);

  const addFolder = useCallback(
    async (name: string) => {
      if (!userId || !db) return;

      const now = Timestamp.now();
      await addDoc(collection(db, 'folders'), {
        name,
        userId,
        createdAt: now,
        updatedAt: now,
      });
    },
    [userId]
  );

  const updateFolder = useCallback(async (id: string, name: string) => {
    if (!db) return;
    const docRef = doc(db, 'folders', id);
    await updateDoc(docRef, {
      name,
      updatedAt: Timestamp.now(),
    });
  }, []);

  const deleteFolder = useCallback(async (id: string) => {
    if (!db) return;
    const docRef = doc(db, 'folders', id);
    await deleteDoc(docRef);
  }, []);

  return {
    folders,
    loading,
    addFolder,
    updateFolder,
    deleteFolder,
  };
}
