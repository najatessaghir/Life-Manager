import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator } from 'react-native';
import { palette } from '@/constants/design-tokens';
import { AuthProvider, useAuth } from '@/features/auth/provider';

function Navigation() {
  const { isLoading, isAuthenticated } = useAuth();
  if (isLoading) return <ActivityIndicator size="large" color={palette.muted} style={{ flex: 1, backgroundColor: palette.canvas }} />;
  return <Stack screenOptions={{ headerShown: false }}>
    <Stack.Protected guard={isAuthenticated}><Stack.Screen name="(tabs)" /></Stack.Protected>
    <Stack.Protected guard={!isAuthenticated}><Stack.Screen name="(auth)" /></Stack.Protected>
  </Stack>;
}

const navigationTheme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: palette.canvas, card: palette.surface, text: palette.ink, border: palette.border } };
export default function RootLayout() {
  return <ThemeProvider value={navigationTheme}><StatusBar style="dark" />
    <AuthProvider><Navigation /></AuthProvider>
  </ThemeProvider>;
}
