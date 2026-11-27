import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { db } from './firebase';
import { money, sampleState, STORE, uid } from './logic';
import type { State } from './logic';

export type CloudStatus = 'connecting' | 'synced' | 'error';

type Ctx = {
  state: State;
  ready: boolean;
  loadError: boolean;
  saveError: boolean;
  retryLoad: () => void;
  retrySave: () => void;
  /** Apply a change to a copy of state, then persist it. */
  update: (fn: (s: State) => void) => void;
  replace: (s: State) => void;
  m: (n: number) => string;
  toast: (msg: string) => void;
  toastMsg: string | null;
  /** Firebase cloud sync status */
  cloud: CloudStatus;
};

const StoreCtx = createContext<Ctx>(null as unknown as Ctx);
export const useStore = () => useContext(StoreCtx);

const DEVICE_KEY = 'pocket-pip-device';

/** JSON string with sorted keys, so Firestore's field order doesn't matter. */
function stable(v: unknown): string {
  if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    return '{' + Object.keys(o).sort().map(k => JSON.stringify(k) + ':' + stable(o[k])).join(',') + '}';
  }
  return JSON.stringify(v);
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(sampleState);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [saveAttempt, setSaveAttempt] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // --- Firebase ---
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [cloud, setCloud] = useState<CloudStatus>('connecting');
  const [cloudReady, setCloudReady] = useState(false);
  const lastSynced = useRef<string | null>(null);
  const firstSnap = useRef(true);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 1800);
  }, []);

  // 1. Load from the phone (same as before)
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORE)
      .then(raw => {
        if (!active || !raw) return;
        const stored: unknown = JSON.parse(raw);
        if (!isStoredState(stored)) throw new Error('Saved data is invalid.');
        setState(stored);
      })
      .catch(() => { if (active) setLoadError(true); })
      .finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, [loadAttempt]);

  // 2. Save to the phone (same as before)
  useEffect(() => {
    if (!ready || loadError) return;
    let active = true;
    AsyncStorage.setItem(STORE, JSON.stringify(state))
      .then(() => { if (active) setSaveError(false); })
      .catch(() => { if (active) setSaveError(true); });
    return () => { active = false; };
  }, [state, ready, loadError, saveAttempt]);

  // 3. A unique ID for this phone → Firestore document users/{deviceId}
  useEffect(() => {
    AsyncStorage.getItem(DEVICE_KEY)
      .then(async id => {
        if (!id) {
          id = 'device-' + uid() + uid();
          await AsyncStorage.setItem(DEVICE_KEY, id);
        }
        setDeviceId(id);
      })
      .catch(() => setCloud('error'));
  }, []);

  // 4. Real-time listener: cloud → app
  useEffect(() => {
    if (!ready || loadError || !deviceId) return;
    setCloud('connecting');
    firstSnap.current = true;
    const unsub = onSnapshot(
      doc(db, 'users', deviceId),
      snap => {
        if (snap.metadata.hasPendingWrites) return; // our own write, not confirmed yet
        setCloud('synced');
        const isFirst = firstSnap.current;
        firstSnap.current = false;
        setCloudReady(true);
        if (!snap.exists()) return; // no data in cloud yet → effect 5 uploads it
        const data = snap.data();
        if (!isStoredState(data)) return;
        const s = stable(data);
        if (s === lastSynced.current) return; // nothing new
        lastSynced.current = s;
        setState(data);
        if (!isFirst) toast('☁️ Cloud-оос шинэчлэгдлээ');
      },
      () => setCloud('error'),
    );
    return unsub;
  }, [ready, loadError, deviceId, toast]);

  // 5. App → cloud (0.5 s after a change)
  useEffect(() => {
    if (!cloudReady || !deviceId) return;
    const clean = JSON.parse(JSON.stringify(state)); // Firestore rejects undefined
    const s = stable(clean);
    if (s === lastSynced.current) return;
    const t = setTimeout(() => {
      lastSynced.current = s;
      setDoc(doc(db, 'users', deviceId), clean)
        .then(() => { setCloud('synced'); console.log('☁️ Firestore-д хадгалагдлаа'); })
        .catch(e => { setCloud('error'); console.log('❌ Firestore алдаа:', e.message); });
    }, 500);
    return () => clearTimeout(t);
  }, [state, cloudReady, deviceId]);

  const update = useCallback((fn: (s: State) => void) => {
    setState(prev => { const next: State = JSON.parse(JSON.stringify(prev)); fn(next); return next; });
  }, []);
  const retryLoad = useCallback(() => {
    setReady(false);
    setLoadError(false);
    setLoadAttempt(attempt => attempt + 1);
  }, []);
  const retrySave = useCallback(() => setSaveAttempt(attempt => attempt + 1), []);

  const m = useCallback((n: number) => money(n, state.currency), [state.currency]);

  return (
    <StoreCtx.Provider value={{
      state, ready, loadError, saveError, retryLoad, retrySave,
      update, replace: setState, m, toast, toastMsg, cloud,
    }}>
      {children}
    </StoreCtx.Provider>
  );
}

function isStoredState(value: unknown): value is State {
  if (!value || typeof value !== 'object') return false;
  const stored = value as Record<string, unknown>;
  const isObject = (item: unknown) => typeof item === 'object' && item !== null && !Array.isArray(item);
  return stored.v === 1
    && typeof stored.sample === 'boolean'
    && typeof stored.currency === 'string'
    && typeof stored.daily === 'number' && Number.isFinite(stored.daily)
    && typeof stored.coins === 'number' && Number.isFinite(stored.coins)
    && typeof stored.started === 'string'
    && Array.isArray(stored.entries)
    && Array.isArray(stored.jars)
    && Array.isArray(stored.deposits)
    && isObject(stored.claimed)
    && Array.isArray(stored.owned)
    && isObject(stored.wear);
}