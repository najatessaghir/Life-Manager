import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { clampProgress, radii, shadows, sizing, space, typography } from '@/constants/design-tokens';
import { Gradient } from './gradient';
import { Icon } from './icon';

export const ui = StyleSheet.create({
  stack: { gap: space.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md, flexWrap: 'wrap' },
  grow: { flex: 1, minWidth: 0 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xl },
  column: { flexGrow: 1, flexShrink: 1, flexBasis: sizing.column, gap: space.xl, minWidth: 0, maxWidth: '100%' },
  eyebrow: typography.label,
  bigNumber: typography.display,
  iconTile: { width: sizing.iconTile, height: sizing.iconTile, borderRadius: radii.icon, alignItems: 'center', justifyContent: 'center' },
});

export function ScreenContainer({ children, title, subtitle, action }: PropsWithChildren<{
  title: string; subtitle: string; action?: React.ReactNode;
}>) {
  const theme = useTheme();
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.content}>
          <View style={ui.between}>
            <View style={[ui.stack, { flexShrink: 1, maxWidth: '100%' }]}>
              <View style={ui.row}><Icon name="spark" size={18} /><ThemedText style={ui.eyebrow} themeColor="accent">LIFE MANAGER / {theme.identity.name.toUpperCase()}</ThemedText></View>
              <View style={{ gap: space.sm }}>
                <ThemedText accessibilityRole="header" type="title">{title}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">{subtitle}</ThemedText>
              </View>
            </View>
            {action}
          </View>
          {children}
          <ThemedText style={styles.footer} themeColor="textSecondary">A little structure. More room for life.</ThemedText>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export function Card({ children, style, tone = 'default' }: PropsWithChildren<{
  style?: StyleProp<ViewStyle>; tone?: 'default' | 'soft' | 'warm';
}>) {
  const theme = useTheme();
  return <View style={[styles.card, { borderColor: tone === 'default' ? theme.border : theme.identity.soft,
    backgroundColor: theme.backgroundElement }, style]}>
    {tone !== 'default' && <Gradient colors={theme.identity.gradient} radius={radii.card} />}
    {children}</View>;
}

export function SectionHeader({ title, detail, action }: { title: string; detail?: string; action?: React.ReactNode }) {
  return <View style={ui.between}><View style={ui.grow}>
    <ThemedText type="subtitle" accessibilityRole="header">{title}</ThemedText>
    {detail && <ThemedText type="small" themeColor="textSecondary">{detail}</ThemedText>}
  </View>{action}</View>;
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const theme = useTheme();
  const percent = clampProgress(value);
  return <View accessibilityRole="progressbar" accessibilityLabel={label}
    aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(percent)}
    accessibilityValue={{ min: 0, max: 100, now: Math.round(percent) }}
    style={[styles.track, { backgroundColor: theme.backgroundSelected }]}>
    <View style={{ width: `${percent}%`, height: '100%', backgroundColor: theme.accent, borderRadius: radii.pill }} />
  </View>;
}

export function EmptyState({ title, message, action }: { title: string; message: string; action?: React.ReactNode }) {
  return <View style={styles.empty}><ThemedText type="subtitle">{title}</ThemedText>
    <ThemedText themeColor="textSecondary" style={{ textAlign: 'center' }}>{message}</ThemedText>{action}</View>;
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, alignItems: 'center' },
  content: { width: '100%', maxWidth: sizing.content, padding: space.xl, paddingTop: space.hero, gap: space.section, paddingBottom: space.bottom },
  card: { padding: space.xl, borderRadius: radii.card, borderWidth: 1, gap: space.lg, boxShadow: shadows.card },
  track: { height: sizing.track, overflow: 'hidden', borderRadius: radii.pill },
  empty: { alignItems: 'center', padding: space.xl, gap: space.md },
  footer: { textAlign: 'center', ...typography.caption, paddingVertical: space.md },
});
