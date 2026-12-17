import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { auth } from './authInit';
import { db } from './firebase';
import { freshState, State, STORE } from './logic';

type AuthCtx = {
  user: User | null;
  initializing: boolean;
  register: (name: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
};

const Ctx = createContext<AuthCtx>(null as unknown as AuthCtx);
export const useAuth = () => useContext(Ctx);

/** Turns Firebase error codes into short messages for the form. */
export function authMessage(e: unknown): string {
  const code = (e as { code?: string })?.code || '';
  switch (code) {
    case 'auth/email-already-in-use': return 'This email already has an account. Log in instead.';
    case 'auth/invalid-email': return 'That email address doesn’t look right.';
    case 'auth/weak-password': return 'Password must be at least 6 characters.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found': return 'Email or password is incorrect.';
    case 'auth/too-many-requests': return 'Too many tries. Wait a minute and try again.';
    case 'auth/network-request-failed': return 'No internet connection. Check it and try again.';
    case 'auth/configuration-not-found':
    case 'auth/operation-not-allowed': return 'Email sign-up is turned off in Firebase. Enable Email/Password in the Firebase console.';
    default: return 'Something went wrong. Please try again.';
  }
}

/** Data a brand-new account starts with: whatever was already on this phone, unless it was only sample data. */
async function startingData(): Promise<State> {
  try {
    const raw = await AsyncStorage.getItem(STORE);
    const local = raw ? JSON.parse(raw) : null;
    if (local?.v === 1 && local.sample === false) return local as State;
  } catch { /* fall through */ }
  return freshState();
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [initializing, setInitializing] = useState(true);
  // while an account is being created, hold back the signed-in user until its first data is saved
  const registering = useRef(false);

  useEffect(() => onAuthStateChanged(auth, u => {
    if (!registering.current) setUser(u);
    setInitializing(false);
  }), []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    registering.current = true;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      try {
        if (name.trim()) await updateProfile(cred.user, { displayName: name.trim() });
        const data = await startingData();
        await AsyncStorage.setItem(`${STORE}:${cred.user.uid}`, JSON.stringify(data)).catch(() => {});
        await setDoc(doc(db, 'users', cred.user.uid), JSON.parse(JSON.stringify(data)));
      } catch {
        // the account exists; the store uploads the local copy once it connects
      }
    } finally {
      registering.current = false;
      setUser(auth.currentUser);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const logout = useCallback(() => signOut(auth), []);
  const resetPassword = useCallback((email: string) => sendPasswordResetEmail(auth, email.trim()), []);

  return (
    <Ctx.Provider value={{ user, initializing, register, login, logout, resetPassword }}>
      {children}
    </Ctx.Provider>
  );
}
