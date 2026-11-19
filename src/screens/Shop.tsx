import React from 'react';
import { Text, View } from 'react-native';
import { Item, ITEMS } from '../logic';
import { Coin, Pip } from '../pixel';
import { useStore } from '../store';
import { fonts, useTheme } from '../theme';
import { Btn, H3, Note, Sec } from '../ui';

export default function Shop() {
  const t = useTheme();
  const { state, update, toast } = useStore();

  const buy = (it: Item) => {
    if (state.coins < it.price || state.owned.includes(it.id)) return;
    update(s => { s.coins -= it.price; s.owned.push(it.id); s.wear[it.slot] = it.id; });
    toast(`Pip is wearing the ${it.name.toLowerCase()}`);
  };
  const wear = (it: Item) => update(s => { s.wear[it.slot] = s.wear[it.slot] === it.id ? null : it.id; });

  return (
    <>
      <Sec>
        <H3>{"PIP'S WARDROBE"}</H3>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {ITEMS.map(it => {
            const own = state.owned.includes(it.id), on = state.wear[it.slot] === it.id;
            return (
              <View key={it.id} style={{
                width: '46%', flexGrow: 1, borderWidth: 2, borderColor: on ? t.ink : t.line, borderRadius: 16,
                padding: 10, alignItems: 'center', gap: 6,
              }}>
                <Pip mood={{ eyes: 'happy', mouth: 'smile', cheeks: true }} wear={{ [it.slot]: it.id }} size={96} />
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: 12, color: t.ink, textAlign: 'center' }}>{it.name}</Text>
                {own ? (
                  <Btn label={on ? 'Take off' : 'Wear'} dark={!on} onPress={() => wear(it)} />
                ) : (
                  <>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Coin size={14} />
                      <Text style={{ fontFamily: fonts.num, fontSize: 14, color: t.ink }}>{it.price}</Text>
                    </View>
                    <Btn label="Buy" dark disabled={state.coins < it.price} onPress={() => buy(it)} />
                  </>
                )}
              </View>
            );
          })}
        </View>
      </Sec>
      <Note>You have {state.coins} coins. Earn more on the Missions tab.</Note>
    </>
  );
}
