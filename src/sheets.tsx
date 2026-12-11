import React, { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { addDays, CATS, CatId, CURRENCIES, fmtNum, freshState, key, moodFor, num, ratioOn, todayKey, uid, WEEKDAYS } from './logic';
import { useAuth } from './auth';
import { useStore } from './store';
import { fonts, useTheme } from './theme';
import { Btn, Chip, Cta, Err, Field, Input, Note } from './ui';

function Sheet({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: React.ReactNode }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <Pressable onPress={onClose} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,.35)' }} accessibilityLabel="Close" />
        <View style={{
          backgroundColor: t.card, borderTopWidth: 2, borderColor: t.ink, borderTopLeftRadius: 22, borderTopRightRadius: 22,
          maxHeight: '90%', width: '100%', maxWidth: 520, alignSelf: 'center',
        }}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 18, paddingBottom: 18 + insets.bottom, gap: 12 }}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const H2 = ({ children }: { children: string }) => {
  const t = useTheme();
  return <Text style={{ fontFamily: fonts.pixel, fontSize: 16, color: t.ink }}>{children}</Text>;
};

export function LogSheet({ visible, onClose, onSaved }: { visible: boolean; onClose: () => void; onSaved: () => void }) {
  const t = useTheme();
  const { state, update, m, toast } = useStore();
  const [amt, setAmt] = useState('');
  const [chosen, setChosen] = useState<CatId>('food');
  const [note, setNote] = useState('');
  const [day, setDay] = useState(todayKey());
  const [err, setErr] = useState('');

  const reset = () => { setAmt(''); setChosen('food'); setNote(''); setDay(todayKey()); setErr(''); };
  const close = () => { reset(); onClose(); };

  const quick = [0.05, 0.1, 0.2, 0.5].map(p => {
    const v = state.daily * p, mag = Math.pow(10, Math.floor(Math.log10(Math.max(1, v))));
    return Math.max(1, Math.round(v / mag) * mag);
  });
  const days = Array.from({ length: 7 }, (_, i) => addDays(new Date(), -i));
  const dayLabel = (d: Date, i: number) => (i === 0 ? 'Today' : i === 1 ? 'Yesterday' : `${WEEKDAYS[d.getDay()]} ${d.getDate()}`);

  const saveIt = () => {
    const a = num(amt);
    if (!(a > 0)) { setErr('Enter an amount above zero.'); return; }
    const tk = todayKey();
    const before = moodFor(ratioOn(state, tk));
    // work out the new mood from the same data the update will produce
    const after = moodFor(state.daily > 0 && day === tk ? (state.entries.filter(e => e.d === tk).reduce((s, e) => s + e.amt, 0) + a) / state.daily : ratioOn(state, tk));
    update(s => {
      s.entries.push({ id: uid(), d: day, cat: chosen, amt: a, note: note.trim() });
      if (day < s.started) s.started = day;
    });
    reset(); onSaved();
    toast(after.id !== before.id ? after.text : `Logged ${m(a)}`);
  };

  return (
    <Sheet visible={visible} onClose={close}>
      <H2>LOG SPENDING</H2>
      <TextInput
        value={amt} onChangeText={v => { setAmt(v); setErr(''); }} keyboardType="decimal-pad" placeholder="0" autoFocus
        placeholderTextColor={t.muted} accessibilityLabel="Amount"
        style={{ fontFamily: fonts.num, fontSize: 30, textAlign: 'center', color: t.ink, borderWidth: 2, borderColor: t.line, borderRadius: 10, padding: 8 }}
      />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {quick.map(v => <Chip key={v} label={`+${m(v)}`} onPress={() => setAmt(fmtNum((num(amt) || 0) + v))} />)}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }} accessibilityLabel="Category">
        {CATS.map(c => <Chip key={c.id} label={c.name} dot={t[c.c] as string} pressed={c.id === chosen} onPress={() => setChosen(c.id)} />)}
      </View>
      <Field label="Note">
        <Input value={note} onChangeText={setNote} placeholder="Lunch, bus, gift…" maxLength={60} />
      </Field>
      <Field label="Day">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {days.map((d, i) => <Chip key={key(d)} label={dayLabel(d, i)} pressed={day === key(d)} onPress={() => setDay(key(d))} />)}
        </View>
      </Field>
      <Err>{err}</Err>
      <Cta label="Save" onPress={saveIt} />
    </Sheet>
  );
}

function AccountBox({ onClose }: { onClose: () => void }) {
  const t = useTheme();
  const { user, logout } = useAuth();
  const { cloud } = useStore();
  const status = cloud === 'synced' ? 'Synced to your account' : cloud === 'error' ? 'Couldn’t reach the cloud, saved on this device' : 'Connecting…';
  return (
    <View style={{ borderTopWidth: 1, borderStyle: 'dashed', borderColor: t.line, paddingTop: 12, gap: 8 }}>
      <Text style={{ fontFamily: fonts.pixel, fontSize: 12, color: t.muted }}>ACCOUNT</Text>
      <View>
        {user?.displayName ? <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14, color: t.ink }}>{user.displayName}</Text> : null}
        <Text style={{ fontFamily: fonts.body, fontSize: 12, color: t.muted }}>{user?.email}</Text>
      </View>
      <Note>{status}.</Note>
      <Btn label="Log out" onPress={() => { onClose(); logout().catch(() => {}); }} />
    </View>
  );
}

export function SettingsSheet({ visible, onClose, onReset }: { visible: boolean; onClose: () => void; onReset: () => void }) {
  // the form mounts fresh each time the sheet opens, so it always starts from the saved values
  return (
    <Sheet visible={visible} onClose={onClose}>
      {visible ? <SettingsForm onClose={onClose} onReset={onReset} /> : null}
    </Sheet>
  );
}

function SettingsForm({ onClose, onReset }: { onClose: () => void; onReset: () => void }) {
  const { state, update, replace, toast } = useStore();
  const [daily, setDaily] = useState(fmtNum(state.daily));
  const [cur, setCur] = useState(state.currency);
  const [err, setErr] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const saveIt = () => {
    const d = num(daily);
    if (!(d > 0)) { setErr('Daily budget must be above zero.'); return; }
    update(s => { s.daily = d; s.currency = cur; });
    onClose(); toast('Settings saved');
  };
  const reset = () => {
    if (!confirmReset) { setConfirmReset(true); return; }
    replace(freshState(state)); onReset(); toast('Fresh start');
  };

  return (
    <>
      <H2>SETTINGS</H2>
      <Field label="Daily spending budget">
        <Input value={daily} onChangeText={v => setDaily(v ? fmtNum(num(v) || 0) : '')} keyboardType="decimal-pad" />
      </Field>
      <Field label="Currency">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {Object.entries(CURRENCIES).map(([k, c]) => <Chip key={k} label={`${c.s} ${k}`} pressed={k === cur} onPress={() => setCur(k)} />)}
        </View>
      </Field>
      <Note>Tip: take your monthly take-home pay, subtract rent, bills and what you want to save, then divide by 30.</Note>
      <Err>{err}</Err>
      <Cta label="Save settings" onPress={saveIt} />
      <Btn label={confirmReset ? 'Tap again to erase all data' : 'Start fresh (erase everything)'} danger={confirmReset} onPress={reset} />
      <AccountBox onClose={onClose} />
    </>
  );
}
