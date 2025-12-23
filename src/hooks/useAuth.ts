'use client';

import { useState, useEffect } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { User as AppUser } from '@/types';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser && db) {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          setAppUser(userDoc.data() as AppUser);
        } else {
          const newAppUser: AppUser = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            customColors: [],
          };
          await setDoc(userDocRef, newAppUser);
          setAppUser(newAppUser);
        }
      } else {
        setAppUser(null);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    if (!auth) throw new Error('Auth not initialized');
    return signInWithEmailAndPassword(auth, email, password);
  };

  const signUp = async (email: string, password: string, displayName: string) => {
    if (!auth || !db) throw new Error('Firebase not initialized');
    const result = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(result.user, { displayName });

    const newAppUser: AppUser = {
      uid: result.user.uid,
      email: result.user.email,
      displayName,
      customColors: [],
    };
    await setDoc(doc(db, 'users', result.user.uid), newAppUser);

    return result;
  };

  const signOut = async () => {
    if (!auth) throw new Error('Auth not initialized');
    return firebaseSignOut(auth);
  };

  const saveCustomColor = async (color: string) => {
    if (!user || !appUser || !db) return;

    const updatedColors = [...appUser.customColors, color];
    const userDocRef = doc(db, 'users', user.uid);
    await setDoc(userDocRef, { ...appUser, customColors: updatedColors }, { merge: true });
    setAppUser({ ...appUser, customColors: updatedColors });
  };

  const removeCustomColor = async (color: string) => {
    if (!user || !appUser || !db) return;

    const updatedColors = appUser.customColors.filter((c) => c !== color);
    const userDocRef = doc(db, 'users', user.uid);
    await setDoc(userDocRef, { ...appUser, customColors: updatedColors }, { merge: true });
    setAppUser({ ...appUser, customColors: updatedColors });
  };

  return {
    user,
    appUser,
    loading,
    signIn,
    signUp,
    signOut,
    saveCustomColor,
    removeCustomColor,
  };
}
