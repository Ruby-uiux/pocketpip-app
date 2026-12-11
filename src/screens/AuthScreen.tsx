import React, { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { authMessage, useAuth } from '../auth';
import { Pip } from '../pixel';
import { fonts, useTheme } from '../theme';
import { Err, Field, Input, Note } from '../ui';

type Mode = 'register' | 'login' | 'reset';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { register, login, resetPassword } = useAuth();
  const [mode, setMode] = useState<Mode>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  const switchTo = (m: Mode) => { setMode(m); setErr(''); setInfo(''); setPassword(''); setConfirm(''); };

  const submit = async () => {
    setErr(''); setInfo('');
    if (mode === 'register' && !name.trim()) return setErr('Enter your name.');
    if (!EMAIL_RE.test(email.trim())) return setErr('Enter a valid email address.');
    if (mode !== 'reset' && password.length < 6) return setErr('Password must be at least 6 characters.');
    if (mode === 'register' && password !== confirm) return setErr('Passwords don’t match.');
    setBusy(true);
    try {
      if (mode === 'register') await register(name, email, password);
      else if (mode === 'login') await login(email, password);
      else { await resetPassword(email); setInfo('Check your email for a link to reset your password.'); }
    } catch (e) {
      setErr(authMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const title = mode === 'register' ? 'CREATE ACCOUNT' : mode === 'login' ? 'LOG IN' : 'RESET PASSWORD';
  const action = mode === 'register' ? 'Register' : mode === 'login' ? 'Log in' : 'Send reset link';

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 16, paddingTop: 16 + insets.top, paddingBottom: 16 + insets.bottom }}>
        <View style={{
          width: '100%', maxWidth: 420, alignSelf: 'center', backgroundColor: t.card, borderWidth: 2, borderColor: t.line,
          borderRadius: 28, padding: 22, gap: 14,
        }}>
          <View style={{ alignItems: 'center', gap: 4 }}>
            <Pip mood={{ eyes: 'happy', mouth: 'grin', cheeks: true }} size={120} />
            <Text style={{ fontFamily: fonts.pixel, fontSize: 22, color: t.ink }}>POCKET PIP</Text>
            <Text style={{ fontFamily: fonts.body, fontSize: 12, color: t.muted, textAlign: 'center' }}>
              {mode === 'register' ? 'Make an account so Pip can keep your budget safe on every phone.' : 'Welcome back. Pip missed you.'}
            </Text>
          </View>

          {mode !== 'reset' ? (
            <View style={{ flexDirection: 'row', backgroundColor: t.bg, borderRadius: 12, padding: 4 }} accessibilityRole="tablist">
              {(['register', 'login'] as const).map(m => (
                <Pressable key={m} onPress={() => switchTo(m)} accessibilityRole="tab" accessibilityState={{ selected: mode === m }}
                  style={{ flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center', backgroundColor: mode === m ? t.card : 'transparent' }}>
                  <Text style={{ fontFamily: fonts.pixel, fontSize: 11, color: mode === m ? t.ink : t.muted }}>{m === 'register' ? 'Register' : 'Log in'}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}

          <Text style={{ fontFamily: fonts.pixel, fontSize: 14, color: t.ink }}>{title}</Text>

          {mode === 'register' ? (
            <Field label="Name">
              <Input value={name} onChangeText={setName} placeholder="Saraa" autoComplete="name" textContentType="name" />
            </Field>
          ) : null}
          <Field label="Email">
            <Input value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address"
              autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="emailAddress" />
          </Field>
          {mode !== 'reset' ? (
            <Field label="Password">
              <View style={{ flexDirection: 'row', gap: 6 }}>
                <Input value={password} onChangeText={setPassword} placeholder="At least 6 characters" secureTextEntry={!show}
                  autoCapitalize="none" autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  textContentType={mode === 'register' ? 'newPassword' : 'password'} style={{ flex: 1 }}
                  onSubmitEditing={mode === 'login' ? submit : undefined} />
                <Pressable onPress={() => setShow(s => !s)} accessibilityLabel={show ? 'Hide password' : 'Show password'}
                  style={{ borderWidth: 2, borderColor: t.line, borderRadius: 10, paddingHorizontal: 10, justifyContent: 'center' }}>
                  <Text style={{ fontFamily: fonts.pixel, fontSize: 10, color: t.ink }}>{show ? 'Hide' : 'Show'}</Text>
                </Pressable>
              </View>
            </Field>
          ) : null}
          {mode === 'register' ? (
            <Field label="Confirm password">
              <Input value={confirm} onChangeText={setConfirm} placeholder="Type it again" secureTextEntry={!show}
                autoCapitalize="none" autoComplete="new-password" textContentType="newPassword" onSubmitEditing={submit} />
            </Field>
          ) : null}

          {info ? <Text style={{ fontFamily: fonts.body, fontSize: 12, color: t.good }}>{info}</Text> : <Err>{err}</Err>}

          <Pressable onPress={submit} disabled={busy} accessibilityRole="button"
            style={({ pressed }) => ({ backgroundColor: t.ink, borderRadius: 14, padding: 14, alignItems: 'center', opacity: busy ? 0.6 : 1, transform: [{ translateY: pressed ? 1 : 0 }] })}>
            {busy ? <ActivityIndicator color={t.card} /> : <Text style={{ fontFamily: fonts.pixel, fontSize: 14, color: t.card }}>{action}</Text>}
          </Pressable>

          {mode === 'login' ? (
            <Pressable onPress={() => switchTo('reset')} style={{ alignItems: 'center' }}>
              <Text style={{ fontFamily: fonts.body, fontSize: 12, color: t.muted, textDecorationLine: 'underline' }}>Forgot password?</Text>
            </Pressable>
          ) : null}
          {mode === 'reset' ? (
            <Pressable onPress={() => switchTo('login')} style={{ alignItems: 'center' }}>
              <Text style={{ fontFamily: fonts.body, fontSize: 12, color: t.muted, textDecorationLine: 'underline' }}>Back to log in</Text>
            </Pressable>
          ) : null}
          {mode === 'register' ? <Note style={{ textAlign: 'center' }}>Your budget is saved to your account and synced across devices.</Note> : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
