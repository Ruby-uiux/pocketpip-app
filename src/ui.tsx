import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, TextStyle, View, ViewStyle } from 'react-native';
import { Segs } from './pixel';
import { fonts, useTheme } from './theme';

export function H3({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return <Text style={{ fontFamily: fonts.pixel, fontSize: 12, letterSpacing: 0.7, color: t.muted }}>{children}</Text>;
}

export function Sec({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[{ gap: 8 }, style]}>{children}</View>;
}

export function Box({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const t = useTheme();
  return <View style={[{ borderWidth: 2, borderColor: t.line, borderRadius: 16, padding: 14, gap: 10 }, style]}>{children}</View>;
}

export function Bracket({ ratio, segs = 20, size = 26, height = 16 }: { ratio: number; segs?: number; size?: number; height?: number }) {
  const t = useTheme();
  const b: TextStyle = { fontFamily: fonts.num, fontSize: size, color: t.ink, lineHeight: size * 1.1 };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, width: '100%' }}>
      <Text style={b}>[</Text>
      <Segs ratio={ratio} segs={segs} height={height} />
      <Text style={b}>]</Text>
    </View>
  );
}

export function Kv({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
      <Text style={{ fontFamily: fonts.body, fontSize: 12, color: t.muted, flexShrink: 1 }}>{label}</Text>
      <Text style={{ fontFamily: fonts.num, fontSize: 15, color: valueColor || t.ink }}>{value}</Text>
    </View>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ borderWidth: 2, borderStyle: 'dashed', borderColor: t.line, borderRadius: 12, padding: 12 }}>
      <Text style={{ fontFamily: fonts.body, color: t.muted, fontSize: 12, textAlign: 'center' }}>{children}</Text>
    </View>
  );
}

export function Note({ children, style }: { children: React.ReactNode; style?: TextStyle }) {
  const t = useTheme();
  return <Text style={[{ fontFamily: fonts.body, fontSize: 11, color: t.muted }, style]}>{children}</Text>;
}

export function Btn({ label, onPress, dark, disabled, style, danger }:
  { label: string; onPress: () => void; dark?: boolean; disabled?: boolean; style?: ViewStyle; danger?: boolean }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [{
        backgroundColor: dark ? t.ink : t.card, borderWidth: 2,
        borderColor: danger ? t.bad : dark ? t.ink : t.line, borderRadius: 10,
        paddingVertical: 7, paddingHorizontal: 10, opacity: disabled ? 0.4 : pressed ? 0.8 : 1, alignItems: 'center',
      }, style]}>
      <Text style={{ fontFamily: fonts.pixel, fontSize: 11, color: dark ? t.card : t.ink }}>{label}</Text>
    </Pressable>
  );
}

export function Cta({ label, onPress }: { label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button"
      style={({ pressed }) => ({ backgroundColor: t.ink, borderRadius: 14, padding: 14, width: '100%', alignItems: 'center', transform: [{ translateY: pressed ? 1 : 0 }] })}>
      <Text style={{ fontFamily: fonts.pixel, fontSize: 14, color: t.card }}>{label}</Text>
    </Pressable>
  );
}

export function Input(props: TextInputProps) {
  const t = useTheme();
  const [focus, setFocus] = React.useState(false);
  return (
    <TextInput
      placeholderTextColor={t.muted}
      {...props}
      onFocus={e => { setFocus(true); props.onFocus?.(e); }}
      onBlur={e => { setFocus(false); props.onBlur?.(e); }}
      style={[{
        fontFamily: fonts.body, fontSize: 14, color: t.ink, backgroundColor: t.card, borderWidth: 2,
        borderColor: focus ? t.coin : t.line, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 10, flex: 0,
      }, props.style]}
    />
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ gap: 4 }}>
      <Text style={{ fontFamily: fonts.body, fontSize: 11, color: t.muted }}>{label}</Text>
      {children}
    </View>
  );
}

export function Chip({ label, pressed, onPress, dot }: { label: string; pressed?: boolean; onPress: () => void; dot?: string }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!pressed }}
      style={{
        flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 2, borderColor: pressed ? t.ink : t.line,
        backgroundColor: pressed ? t.bg : t.card, borderRadius: 999, paddingVertical: 5, paddingHorizontal: 10,
      }}>
      {dot ? <View style={{ width: 10, height: 10, backgroundColor: dot }} /> : null}
      <Text style={{ fontFamily: fonts.body, fontSize: 12, color: t.ink }}>{label}</Text>
    </Pressable>
  );
}

export function Err({ children }: { children: string }) {
  const t = useTheme();
  return <Text style={{ fontFamily: fonts.body, color: t.bad, fontSize: 12, minHeight: 14 }}>{children}</Text>;
}

export function SampleBanner({ onFresh }: { onFresh: () => void }) {
  const t = useTheme();
  return (
    <View style={[s.banner, { borderColor: t.coin }]}>
      <Text style={{ fontFamily: fonts.body, fontSize: 12, color: t.ink, flex: 1, minWidth: 160 }}>
        This is sample data so you can see how Pip works.
      </Text>
      <Pressable onPress={onFresh} style={{ backgroundColor: t.ink, borderRadius: 8, paddingVertical: 6, paddingHorizontal: 8 }}>
        <Text style={{ fontFamily: fonts.pixel, fontSize: 11, color: t.card }}>Start fresh</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  banner: {
    borderWidth: 2, borderStyle: 'dashed', borderRadius: 12, padding: 10, flexDirection: 'row',
    gap: 8, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap',
  },
});
