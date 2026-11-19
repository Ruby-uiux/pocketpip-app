import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { fmtNum, Jar, num, todayKey, uid } from '../logic';
import { useStore } from '../store';
import { fonts, useTheme } from '../theme';
import { Box, Bracket, Btn, Empty, Err, Field, H3, Input, Sec } from '../ui';

function JarCard({ j, pendingDel, setPendingDel }: { j: Jar; pendingDel: string | null; setPendingDel: (id: string | null) => void }) {
  const t = useTheme();
  const { update, m, toast } = useStore();
  const [open, setOpen] = useState(false);
  const [amt, setAmt] = useState('');
  const r = j.target ? j.saved / j.target : 0;

  const move = (dep: boolean) => {
    const a = num(amt);
    if (!(a > 0)) { toast('Enter an amount'); return; }
    if (!dep && a > j.saved) { toast(`Only ${m(j.saved)} is available to withdraw`); return; }
    if (dep) {
      const full = j.saved + a >= j.target;
      update(s => { const x = s.jars.find(q => q.id === j.id)!; x.saved += a; s.deposits.push({ d: todayKey(), jar: j.id, amt: a }); });
      toast(full ? `${j.name} is full!` : `Added ${m(a)}`);
    } else {
      update(s => { const x = s.jars.find(q => q.id === j.id)!; x.saved = Math.max(0, x.saved - a); });
      toast(`Took out ${m(a)}`);
    }
    setAmt('');
  };

  const del = () => {
    if (pendingDel !== j.id) { setPendingDel(j.id); return; }
    update(s => { s.jars = s.jars.filter(x => x.id !== j.id); });
    setPendingDel(null);
  };

  return (
    <View style={{ borderWidth: 2, borderColor: t.line, borderRadius: 16, padding: 14, gap: 8 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
        <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14, color: t.ink, flexShrink: 1 }}>{j.name}</Text>
        <Text style={{ fontFamily: fonts.pixel, fontSize: 11, color: t.muted }}>{Math.floor(Math.min(r, 1) * 100)}%</Text>
      </View>
      <Bracket ratio={r} segs={16} size={18} height={12} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ fontFamily: fonts.body, fontSize: 12, color: t.muted }}>{m(j.saved)} saved</Text>
        <Text style={{ fontFamily: fonts.body, fontSize: 12, color: t.ink }}>goal {m(j.target)}</Text>
      </View>
      {open ? (
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Input value={amt} onChangeText={setAmt} keyboardType="decimal-pad" placeholder="Amount" autoFocus
            accessibilityLabel={`Amount for ${j.name}`} style={{ flex: 1 }} />
          <Btn dark label="Add" onPress={() => move(true)} style={{ justifyContent: 'center' }} />
          <Btn label="Take out" onPress={() => move(false)} style={{ justifyContent: 'center' }} />
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
        <Btn label="Deposit / take out" onPress={() => setOpen(o => !o)} />
        <Btn label={pendingDel === j.id ? 'Tap again to delete' : 'Delete'} onPress={del} danger={pendingDel === j.id} />
      </View>
    </View>
  );
}

export default function Jars() {
  const { state, update, m, toast } = useStore();
  const [pendingDel, setPendingDel] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [err, setErr] = useState('');

  const create = () => {
    const n = name.trim(), tg = num(target);
    if (!n) { setErr('Give the jar a name.'); return; }
    if (!(tg > 0)) { setErr('Set a goal amount above zero.'); return; }
    update(s => { s.jars.push({ id: uid(), name: n, target: tg, saved: 0 }); });
    setName(''); setTarget(''); setErr('');
    toast('Jar opened');
  };

  return (
    <>
      <Sec>
        <H3>SAVINGS JARS</H3>
        {state.jars.length
          ? state.jars.map(j => <JarCard key={j.id} j={j} pendingDel={pendingDel} setPendingDel={setPendingDel} />)
          : <Empty>No jars yet. A jar is a savings goal: a trip, a phone, a rainy-day fund.</Empty>}
      </Sec>
      <Box>
        <H3>NEW JAR</H3>
        <Field label="What are you saving for?">
          <Input value={name} onChangeText={setName} placeholder="Winter coat" />
        </Field>
        <Field label="Goal amount">
          <Input value={target} onChangeText={v => setTarget(v ? fmtNum(num(v) || 0) : '')} keyboardType="decimal-pad" placeholder={m(state.daily * 10)} />
        </Field>
        <Err>{err}</Err>
        <Btn dark label="Open jar" onPress={create} />
      </Box>
    </>
  );
}
