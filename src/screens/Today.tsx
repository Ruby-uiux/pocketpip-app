import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Pressable, Text, View } from 'react-native';
import { cat, LINES, moodFor, ratioOn, spentOn, streak, todayKey } from '../logic';
import { Flame, Pip } from '../pixel';
import { useStore } from '../store';
import { fonts, useTheme } from '../theme';
import { Bracket, Cta, Empty, H3, Sec } from '../ui';

export default function Today({ onLog }: { onLog: () => void }) {
  const t = useTheme();
  const { state, update, m } = useStore();
  const tk = todayKey(), spent = spentOn(state, tk), r = ratioOn(state, tk), mood = moodFor(r);
  const left = state.daily - spent, st = streak(state);
  const list = state.entries.filter(e => e.d === tk).slice().reverse();

  // two-step "bob" like the CSS steps(2) animation
  const [up, setUp] = useState(false);
  useEffect(() => {
    let id: ReturnType<typeof setInterval> | undefined;
    AccessibilityInfo.isReduceMotionEnabled().then(reduce => {
      if (!reduce) id = setInterval(() => setUp(u => !u), 600);
    }).catch(() => {});
    return () => { if (id) clearInterval(id); };
  }, []);

  const [bubble, setBubble] = useState<string | null>(null);
  const bubbleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const talk = () => {
    const ls = LINES[mood.id];
    setBubble(ls[Math.floor(Math.random() * ls.length)]);
    if (bubbleTimer.current) clearTimeout(bubbleTimer.current);
    bubbleTimer.current = setTimeout(() => setBubble(null), 2200);
  };

  return (
    <>
      <View style={{ alignItems: 'center', gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Text style={{ fontFamily: fonts.num, fontSize: 30, color: r > 1 ? t.bad : t.ink }}>{m(spent)}</Text>
          <Text style={{ fontFamily: fonts.num, fontSize: 18, color: t.muted }}>/ {m(state.daily)}</Text>
        </View>
        <Text style={{ fontFamily: fonts.body, fontSize: 12, color: t.muted, letterSpacing: 0.2 }}>
          {left >= 0
            ? <><Text style={{ color: t.ink, fontFamily: fonts.bodyBold }}>{m(left)}</Text> left to spend today</>
            : <><Text style={{ color: t.bad, fontFamily: fonts.bodyBold }}>{m(-left)}</Text>{" over today's budget"}</>}
        </Text>
        <Bracket ratio={r} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Flame lit={st > 0} />
          <Text style={{ fontFamily: fonts.pixel, fontSize: 11, color: t.muted }}>
            {st ? `${st}-day streak under budget` : 'No streak yet. Stay under today.'}
          </Text>
        </View>

        <View style={{ paddingTop: 20, alignItems: 'center' }}>
          {bubble ? (
            <View style={{ position: 'absolute', top: -6, zIndex: 2, alignItems: 'center' }}>
              <View style={{ backgroundColor: t.card, borderWidth: 2, borderColor: t.ink, borderRadius: 10, paddingVertical: 6, paddingHorizontal: 10 }}>
                <Text style={{ fontFamily: fonts.body, fontSize: 12, color: t.ink }}>{bubble}</Text>
              </View>
              <View style={{
                width: 10, height: 10, backgroundColor: t.card, borderRightWidth: 2, borderBottomWidth: 2,
                borderColor: t.ink, transform: [{ rotate: '45deg' }], marginTop: -6,
              }} />
            </View>
          ) : null}
          <Pressable onPress={talk} accessibilityRole="image" accessibilityLabel={mood.text}
            style={{ transform: [{ translateY: up ? -4 : 0 }] }}>
            <Pip mood={mood} wear={state.wear} size={216} />
          </Pressable>
        </View>
        <Text style={{ fontFamily: fonts.body, fontSize: 15, color: t.ink }}>{mood.text}</Text>
      </View>

      <Cta label="+ Log spending" onPress={onLog} />

      <Sec>
        <H3>TODAY</H3>
        {list.length ? (
          <View>
            {list.map((e, i) => (
              <View key={e.id} style={{
                flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10,
                borderBottomWidth: i === list.length - 1 ? 0 : 1, borderStyle: 'dashed', borderColor: t.line,
              }}>
                <View style={{ width: 10, height: 10, backgroundColor: t[cat(e.cat).c] as string }} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={{ fontFamily: fonts.body, fontSize: 14, color: t.ink }}>{cat(e.cat).name}</Text>
                  <Text numberOfLines={1} style={{ fontFamily: fonts.body, fontSize: 11, color: t.muted }}>{e.note || 'No note'}</Text>
                </View>
                <Text style={{ fontFamily: fonts.num, fontSize: 16, color: t.ink }}>{m(e.amt)}</Text>
                <Pressable hitSlop={8} accessibilityLabel={`Delete ${cat(e.cat).name} ${m(e.amt)}`}
                  onPress={() => update(s => { s.entries = s.entries.filter(x => x.id !== e.id); })}
                  style={{ paddingHorizontal: 6, paddingVertical: 2 }}>
                  <Text style={{ color: t.muted, fontSize: 16 }}>×</Text>
                </Pressable>
              </View>
            ))}
          </View>
        ) : <Empty>Nothing spent yet today. Pip approves.</Empty>}
      </Sec>
    </>
  );
}
