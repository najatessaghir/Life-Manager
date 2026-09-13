import { DefaultTheme, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import AppTabs from '@/components/app-tabs';
import { palette } from '@/constants/design-tokens';
import { DemoProvider } from '@/features/demo/provider';

const navigationTheme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: palette.canvas, card: palette.surface, text: palette.ink, border: palette.border } };
export default function RootLayout() {
  return <ThemeProvider value={navigationTheme}><StatusBar style="dark" />
    <DemoProvider><AppTabs /></DemoProvider>
  </ThemeProvider>;
}
