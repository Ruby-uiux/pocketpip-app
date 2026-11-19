import React from 'react';
import { Text, View } from 'react-native';
import { Mission, missions } from '../logic';
import { Badge } from '../pixel';
import { useStore } from '../store';
import { fonts, useTheme } from '../theme';
import { Btn, H3, Note, Sec } from '../ui';

export default function Missions() {
  const t = useTheme();
  const { state, update, toast } = useStore();
  const ms = missions(state), daily = ms.filter(x => x.daily), badges = ms.filter(x => !x.daily);

  const claim = (mi: Mission) => {
    if (!mi.ok || state.claimed[mi.id]) return;
    update(s => { s.claimed[mi.id] = true; s.coins += mi.reward; });
    toast(`+${mi.reward} coins`);
  };

  const row = (mi: Mission) => {
    const got = state.claimed[mi.id];
    return (
      <View key={mi.id} style={{
        flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 2, borderColor: t.line,
        borderRadius: 14, paddingVertical: 10, paddingHorizontal: 12, opacity: got ? 0.55 : 1,
      }}>
        <Badge done={mi.ok} size={30} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={{ fontFamily: fonts.body, fontSize: 13, color: t.ink }}>{mi.name}</Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 11, color: t.muted }}>{mi.hint}</Text>
        </View>
        {got
          ? <Text style={{ fontFamily: fonts.pixel, fontSize: 10, color: t.muted }}>CLAIMED</Text>
          : <Btn label={`+${mi.reward}`} dark={mi.ok} disabled={!mi.ok} onPress={() => claim(mi)} />}
      </View>
    );
  };

  return (
    <>
      <Sec><H3>{"TODAY'S MISSIONS"}</H3>{daily.map(row)}</Sec>
      <Sec><H3>BADGES</H3>{badges.map(row)}</Sec>
      <Note>Coins from missions buy outfits for Pip in the shop.</Note>
    </>
  );
}
