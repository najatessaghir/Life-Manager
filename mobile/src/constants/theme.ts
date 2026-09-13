import '@/global.css';
import { Platform } from 'react-native';
import { pageAccents, palette, space } from './design-tokens';

export const Fonts = {
  sans: Platform.OS === 'web' ? 'var(--font-display)' : Platform.OS === 'ios' ? 'System' : 'sans-serif',
  mono: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
};
export const Colors = { light: {
  text: palette.ink, background: palette.canvas, backgroundElement: palette.surface,
  backgroundSelected: pageAccents.today.soft, textSecondary: palette.muted,
  accent: pageAccents.today.strong, border: palette.border, warm: palette.warm,
  warmText: palette.warmText, danger: palette.danger,
} };
export type ThemeColor = keyof typeof Colors.light;
export const Spacing = { half: space.hair, one: space.xs, two: space.sm, three: space.lg, four: space.xxl, five: space.hero, six: space.huge };
