import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { money, sampleState, STORE } from './logic';
import type { State } from './logic';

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
};

const StoreCtx = createContext<Ctx>(null as unknown as Ctx);
export const useStore = () => useContext(StoreCtx);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(sampleState);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [saveAttempt, setSaveAttempt] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  useEffect(() => {
    if (!ready || loadError) return;
    let active = true;
    AsyncStorage.setItem(STORE, JSON.stringify(state))
      .then(() => { if (active) setSaveError(false); })
      .catch(() => { if (active) setSaveError(true); });
    return () => { active = false; };
  }, [state, ready, loadError, saveAttempt]);

  const update = useCallback((fn: (s: State) => void) => {
    setState(prev => { const next: State = JSON.parse(JSON.stringify(prev)); fn(next); return next; });
  }, []);
  const retryLoad = useCallback(() => {
    setReady(false);
    setLoadError(false);
    setLoadAttempt(attempt => attempt + 1);
  }, []);
  const retrySave = useCallback(() => setSaveAttempt(attempt => attempt + 1), []);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 1800);
  }, []);

  const m = useCallback((n: number) => money(n, state.currency), [state.currency]);

  return (
    <StoreCtx.Provider value={{
      state, ready, loadError, saveError, retryLoad, retrySave,
      update, replace: setState, m, toast, toastMsg,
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
