import "./src/firebase";
import { DotGothic16_400Regular } from '@expo-google-fonts/dotgothic16';
import { IBMPlexMono_400Regular, IBMPlexMono_500Medium, IBMPlexMono_600SemiBold } from '@expo-google-fonts/ibm-plex-mono';
import { Silkscreen_400Regular } from '@expo-google-fonts/silkscreen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, useColorScheme, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { claimable, freshState, STORE } from './src/logic';
import { Coin, Gear, TabIcon } from './src/pixel';
import Jars from './src/screens/Jars';
import Missions from './src/screens/Missions';
import Shop from './src/screens/Shop';
import Today from './src/screens/Today';
import Week from './src/screens/Week';
import { LogSheet, SettingsSheet } from './src/sheets';
import { AuthProvider, useAuth } from './src/auth';
import AuthScreen from './src/screens/AuthScreen';
import { StoreProvider, useStore } from './src/store';
import { dark, fonts, light, ThemeCtx, useTheme } from './src/theme';
import { SampleBanner } from './src/ui';

type TabId = 'today' | 'week' | 'jars' | 'missions' | 'shop';
const TABS: { id: TabId; name: string }[] = [
  { id: 'today', name: 'Today' }, { id: 'week', name: 'Week' }, { id: 'jars', name: 'Jars' },
  { id: 'missions', name: 'Missions' }, { id: 'shop', name: 'Shop' },
];
const TAB_KEY = STORE + ':tab';

function Main() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { state, ready, loadError, saveError, retryLoad, retrySave, replace, toast, toastMsg } = useStore();
  const [tab, setTabState] = useState<TabId>('today');
  const [logOpen, setLogOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    AsyncStorage.getItem(TAB_KEY).then(v => { if (v && TABS.some(x => x.id === v)) setTabState(v as TabId); }).catch(() => {});
  }, []);
  const setTab = (id: TabId) => {
    setTabState(id);
    AsyncStorage.setItem(TAB_KEY, id).catch(() => {});
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  if (!ready && !loadError) {
    return <View style={{ flex: 1, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={t.ink} /></View>;
  }

  if (loadError) {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <View style={{ width: '100%', maxWidth: 420, backgroundColor: t.card, borderWidth: 2, borderColor: t.bad, borderRadius: 16, padding: 18, gap: 12 }}>
          <Text style={{ fontFamily: fonts.pixel, fontSize: 14, color: t.ink }}>SAVED DATA UNAVAILABLE</Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 13, color: t.muted }}>
            Pocket Pip could not read your saved data. Your data has not been overwritten. Check your device storage and try again.
          </Text>
          <Pressable onPress={retryLoad} accessibilityRole="button"
            style={{ backgroundColor: t.ink, borderRadius: 10, padding: 12, alignItems: 'center' }}>
            <Text style={{ fontFamily: fonts.pixel, fontSize: 12, color: t.card }}>RETRY</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const n = claimable(state);
  const showBanner = state.sample && (tab === 'today' || tab === 'week' || tab === 'jars');
  const fresh = () => { replace(freshState(state)); toast('Fresh start. Set your budget in settings.'); };

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <StatusBar style={t.dark ? 'light' : 'dark'} />
      <View style={{ flex: 1, width: '100%', maxWidth: 520, alignSelf: 'center', backgroundColor: t.card, paddingTop: insets.top }}>
        {/* top bar */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingTop: 12 }}>
          <Pressable onPress={() => setTab('shop')} accessibilityLabel="Coins, open shop"
            style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 2, borderColor: t.line, borderRadius: 12, paddingVertical: 4, paddingHorizontal: 10 }}>
            <Coin size={18} />
            <Text style={{ fontFamily: fonts.num, fontSize: 18, color: t.ink }}>{state.coins}</Text>
          </Pressable>
          <Pressable onPress={() => setSettingsOpen(true)} accessibilityLabel="Settings"
            style={{ borderWidth: 2, borderColor: t.line, borderRadius: 12, width: 38, height: 38, alignItems: 'center', justifyContent: 'center' }}>
            <Gear color={t.ink} />
          </Pressable>
        </View>

        {/* screen */}
        <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 8, paddingBottom: 20, gap: 16 }}
          keyboardShouldPersistTaps="handled">
          {saveError ? (
            <Pressable onPress={retrySave} accessibilityRole="button"
              style={{ borderWidth: 2, borderColor: t.bad, borderRadius: 12, padding: 10 }}>
              <Text style={{ fontFamily: fonts.body, fontSize: 12, color: t.bad }}>
                Could not save your latest changes. Tap to retry.
              </Text>
            </Pressable>
          ) : null}
          {showBanner ? <SampleBanner onFresh={fresh} /> : null}
          {tab === 'today' && <Today onLog={() => setLogOpen(true)} />}
          {tab === 'week' && <Week />}
          {tab === 'jars' && <Jars />}
          {tab === 'missions' && <Missions />}
          {tab === 'shop' && <Shop />}
        </ScrollView>

        {/* tabs */}
        <View style={{ flexDirection: 'row', borderTopWidth: 2, borderColor: t.line, paddingHorizontal: 6, paddingTop: 6, paddingBottom: 8 + insets.bottom }}>
          {TABS.map(x => {
            const sel = x.id === tab;
            return (
              <Pressable key={x.id} onPress={() => setTab(x.id)} accessibilityRole="tab" accessibilityState={{ selected: sel }}
                style={{ flex: 1, alignItems: 'center', gap: 4, paddingVertical: 8, paddingHorizontal: 2, borderRadius: 10, backgroundColor: sel ? t.bg : 'transparent' }}>
                <TabIcon id={x.id} color={sel ? t.ink : t.muted} />
                <Text style={{ fontFamily: fonts.pixel, fontSize: 10, color: sel ? t.ink : t.muted }}>{x.name}</Text>
                {x.id === 'missions' && n > 0 ? (
                  <View accessibilityLabel={`${n} to claim`} style={{
                    position: 'absolute', top: 2, right: '18%', backgroundColor: t.coin, minWidth: 16, height: 16,
                    borderRadius: 8, paddingHorizontal: 3, alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Text style={{ fontFamily: fonts.num, fontSize: 11, color: '#1b1b1d', lineHeight: 16 }}>{n}</Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>

        {toastMsg ? (
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 84 + insets.bottom, alignItems: 'center' }}>
            <View style={{ backgroundColor: t.ink, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 12 }}>
              <Text style={{ fontFamily: fonts.pixel, fontSize: 11, color: t.card }}>{toastMsg}</Text>
            </View>
          </View>
        ) : null}
      </View>

      <LogSheet visible={logOpen} onClose={() => setLogOpen(false)} onSaved={() => { setLogOpen(false); setTab('today'); }} />
      <SettingsSheet visible={settingsOpen} onClose={() => setSettingsOpen(false)} onReset={() => { setSettingsOpen(false); setTab('today'); }} />
    </View>
  );
}

export default function App() {
  const scheme = useColorScheme();
  const [loaded] = useFonts({
    Silkscreen_400Regular, DotGothic16_400Regular,
    IBMPlexMono_400Regular, IBMPlexMono_500Medium, IBMPlexMono_600SemiBold,
  });
  const theme = scheme === 'dark' ? dark : light;
  return (
    <SafeAreaProvider>
      <ThemeCtx.Provider value={theme}>
        <AuthProvider>
          {loaded ? <Root /> : <View style={{ flex: 1, backgroundColor: theme.bg }} />}
        </AuthProvider>
      </ThemeCtx.Provider>
    </SafeAreaProvider>
  );
}

/** Signed out → Register / Log in. Signed in → that account's budget. */
function Root() {
  const t = useTheme();
  const { user, initializing } = useAuth();
  if (initializing) {
    return <View style={{ flex: 1, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={t.ink} /></View>;
  }
  if (!user) return <><StatusBar style={t.dark ? 'light' : 'dark'} /><AuthScreen /></>;
  return (
    <StoreProvider key={user.uid} userId={user.uid}>
      <Main />
    </StoreProvider>
  );
}
