import { router } from 'expo-router';
import { useState, type PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View, type TextInputProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/themed-text';
import { PrimaryButton, SecondaryButton, TextAction } from '@/components/ui/controls';
import { Gradient } from '@/components/ui/gradient';
import { Icon } from '@/components/ui/icon';
import { Card, ui } from '@/components/ui/layout';
import { pageAccents, palette, radii, shadows, sizing, space, typography } from '@/constants/design-tokens';
import { useAuth } from './provider';
import { useAuthForm } from './use-form';

function Canvas({ children }: PropsWithChildren) {
  return <View style={ui.grow}>
    <Gradient colors={[pageAccents.today.gradient[0], pageAccents.planner.gradient[1]]} />
    <SafeAreaView style={ui.grow}>
      <KeyboardAvoidingView style={ui.grow} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: space.xl }}>
          <View style={{ width: '100%', maxWidth: sizing.wideColumn, alignSelf: 'center', gap: space.xxl }}>
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  </View>;
}

function Notice({ message }: { message?: string }) {
  return message ? <ThemedText accessibilityRole="alert" type="small" style={{ color: palette.danger }}>{message}</ThemedText> : null;
}

export function Welcome() {
  const { error, logout } = useAuth();
  return <Canvas>
    <View style={{ alignItems: 'center', gap: space.md, marginBottom: space.lg }}>
      <View style={{ padding: space.xl, borderRadius: radii.hero, backgroundColor: palette.surface,
        boxShadow: shadows.raised, marginBottom: space.lg }}>
        <Gradient radius={radii.hero} colors={[pageAccents.planner.soft, pageAccents.today.action[1]]} />
        <Icon name="today" size={52} />
      </View>
      <ThemedText style={typography.display}>Life Manager</ThemedText>
      <ThemedText themeColor="textSecondary" style={{ textAlign: 'center', maxWidth: 280 }}>
        Plan your day, build habits, and make room for the meals you love.
      </ThemedText>
    </View>
    <Card style={{ boxShadow: shadows.raised }}>
      <Notice message={error} />
      {error && <TextAction label="Clear saved session" onPress={logout} />}
      <PrimaryButton label="Create account" icon="arrow" onPress={() => router.push('/register')} />
      <SecondaryButton label="Log in" onPress={() => router.push('/login')} />
    </Card>
  </Canvas>;
}

function Field({ label, secret, ...props }: TextInputProps & { label: string; secret?: boolean }) {
  const [visible, setVisible] = useState(false);
  return <View style={{ gap: space.xs }}>
    <ThemedText type="smallBold">{label}</ThemedText>
    <View style={[ui.row, { borderRadius: radii.control, backgroundColor: pageAccents.planner.gradient[1],
      borderColor: palette.border, borderWidth: 1, paddingHorizontal: space.md }]}>
      <TextInput autoCapitalize="none" autoCorrect={false} accessibilityLabel={label}
        secureTextEntry={secret && !visible} style={[ui.grow, typography.body, { minHeight: sizing.touch, color: palette.ink }]} {...props} />
      {secret && <TextAction label={visible ? 'Hide' : 'Show'} onPress={() => setVisible(!visible)} />}
    </View>
  </View>;
}

function Form({ registering }: { registering: boolean }) {
  const { field, busy, error, submit } = useAuthForm(registering);
  const action = registering ? 'Create account' : 'Log in';
  return <Canvas>
    <View style={{ alignItems: 'flex-start', gap: space.sm }}>
      <TextAction label="‹ Life Manager" onPress={() => !busy && router.dismissTo('/welcome')} />
      <ThemedText type="title">{registering ? 'Create your account' : 'Welcome back'}</ThemedText>
    </View>
    <Card style={{ boxShadow: shadows.raised }}>
      {registering && <Field label="Name" autoCapitalize="words" autoComplete="name" {...field('name')} />}
      <Field label="Email" keyboardType="email-address" autoComplete="email" {...field('email')} />
      <Field label="Password" secret autoComplete={registering ? 'new-password' : 'current-password'}
        onSubmitEditing={registering ? undefined : submit} {...field('password')} />
      {registering && <>
        <ThemedText type="small" themeColor="textSecondary">Use 12 to 256 characters.</ThemedText>
        <Field label="Confirm password" secret autoComplete="new-password" onSubmitEditing={submit} {...field('confirm')} />
      </>}
      <Notice message={error} />
      <PrimaryButton disabled={busy} label={busy ? (registering ? 'Creating account…' : 'Logging in…') : action} onPress={submit} />
      <SecondaryButton disabled={busy} label={registering ? 'Log in' : 'Create account'}
        onPress={() => router.replace(registering ? '/login' : '/register')} />
    </Card>
  </Canvas>;
}

export function Login() { return <Form registering={false} />; }
export function Register() { return <Form registering />; }
