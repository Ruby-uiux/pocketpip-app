import React from 'react';
import { Text, View } from 'react-native';
import { addDays, CATS, key, MONTHS, moodFor, pad, parseKey, ratioOn, short, spentOn, todayKey, WEEKDAYS } from '../logic';
import { Pip } from '../pixel';
import { useStore } from '../store';
import { fonts, useTheme } from '../theme';
import { Box, Bracket, Empty, H3, Kv, Note, Sec } from '../ui';

export default function Week() {
  const t = useTheme();
  const { state, m } = useStore();
  const now = new Date(), days = Array.from({ length: 7 }, (_, i) => addDays(now, i - 6));
  const y = now.getFullYear(), mo = now.getMonth(), dim = new Date(y, mo + 1, 0).getDate(), dayN = now.getDate();
  const prefix = `${y}-${pad(mo + 1)}-`;
  const monthEntries = state.entries.filter(e => e.d.startsWith(prefix));
  const mSpent = monthEntries.reduce((s, e) => s + e.amt, 0), mBudget = state.daily * dim;
  const firstDay = Math.max(1, state.started.startsWith(prefix) ? parseKey(state.started).getDate() : 1);
  const tracked = dayN - firstDay + 1, pace = tracked > 0 ? mSpent / tracked : 0;
  const projected = mSpent + pace * (dim - dayN);
  const byCat = CATS.map(c => ({ ...c, v: monthEntries.filter(e => e.cat === c.id).reduce((s, e) => s + e.amt, 0) }))
    .filter(c => c.v > 0).sort((a, b) => b.v - a.v);
  const maxC = Math.max(1, ...byCat.map(c => c.v));
  const wk = days.reduce((s, d) => s + spentOn(state, key(d)), 0);
  const monthName = MONTHS[mo];
  const over = projected > mBudget;

  return (
    <>
      <Sec>
        <H3>LAST 7 DAYS</H3>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {days.map(d => {
            const k = key(d), active = k >= state.started, isToday = k === todayKey();
            return (
              <View key={k} style={{ flex: 1, alignItems: 'center', gap: 2, minWidth: 0 }}>
                <View style={{ opacity: active ? 1 : 0.3 }}>
                  <Pip mood={active ? moodFor(ratioOn(state, k)) : { eyes: 'dot', mouth: 'flat' }} size={44} />
                </View>
                <Text style={{ fontFamily: fonts.num, fontSize: 11, color: t.ink }}>{active ? short(spentOn(state, k)) : '–'}</Text>
                <Text style={{
                  fontFamily: fonts.body, fontSize: 10, color: isToday ? t.ink : t.muted, borderWidth: 1,
                  borderColor: isToday ? t.ink : t.line, borderRadius: 6, paddingHorizontal: 4,
                }}>{WEEKDAYS[d.getDay()]}</Text>
              </View>
            );
          })}
        </View>
        <Kv label="Spent this week" value={`${m(wk)} / ${m(state.daily * 7)}`} />
      </Sec>

      <Box>
        <H3>{monthName.toUpperCase()} PLAN</H3>
        <Bracket ratio={mBudget ? mSpent / mBudget : 0} size={20} />
        <Kv label="Spent so far" value={m(mSpent)} />
        <Kv label={`Monthly budget (${dim} days)`} value={m(mBudget)} />
        <Kv label="Average per day" value={m(pace)} />
        <Kv label={`At this pace, by ${monthName.slice(0, 3)} ${dim}`} value={m(projected)} valueColor={over ? t.bad : t.good} />
        <Note>
          {over
            ? `About ${m(projected - mBudget)} over. Trimming ${m((projected - mBudget) / Math.max(1, dim - dayN))} a day for the rest of the month fixes it.`
            : `On track to have ${m(mBudget - projected)} left over. That could go into a jar.`}
        </Note>
      </Box>

      <Sec>
        <H3>WHERE IT WENT IN {monthName.toUpperCase()}</H3>
        {byCat.length ? byCat.map(c => (
          <View key={c.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ width: 72, fontFamily: fonts.body, fontSize: 12, color: t.ink }}>{c.name}</Text>
            <View style={{ flex: 1, height: 10, backgroundColor: t.bg }}>
              <View style={{ height: '100%', width: `${(c.v / maxC) * 100}%`, backgroundColor: t[c.c] as string }} />
            </View>
            <Text style={{ fontFamily: fonts.num, fontSize: 13, color: t.ink }}>{m(c.v)}</Text>
          </View>
        )) : <Empty>No spending logged this month yet.</Empty>}
      </Sec>
    </>
  );
}
