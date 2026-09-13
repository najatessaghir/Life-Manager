import { Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { effects, palette, radii, shadows, sizing, space, typography } from '@/constants/design-tokens';
import { useTheme } from '@/hooks/use-theme';
import { Gradient } from './gradient';
import { Icon, type IconName } from './icon';

type ButtonProps = { label: string; onPress: () => void; disabled?: boolean; icon?: IconName };
export function PrimaryButton({ label, onPress, secondary = false, disabled = false, icon }: ButtonProps & { secondary?: boolean }) {
  const theme = useTheme();
  return <Pressable accessibilityRole="button" disabled={disabled} aria-disabled={disabled} accessibilityState={{ disabled }}
    onPress={onPress} style={({ pressed }) => [styles.button, { backgroundColor: secondary ? theme.backgroundElement : theme.identity.pastel,
      borderColor: secondary ? theme.border : theme.identity.pastel,
      boxShadow: secondary || disabled ? shadows.selected : `0px ${effects.glowOffset}px ${effects.glowBlur}px ${theme.identity.glow}`,
      opacity: disabled ? effects.disabledOpacity : pressed ? effects.pressedOpacity : 1,
      transform: [{ scale: pressed ? effects.pressedScale : 1 }] }]}>
    {!secondary && <Gradient colors={theme.identity.action} radius={radii.control} />}
    {icon && <Icon name={icon} size={18} />}
    <ThemedText type="smallBold" themeColor="accent" style={{ flexShrink: 1, textAlign: 'center' }}>{label}</ThemedText>
  </Pressable>;
}
export function SecondaryButton(props: ButtonProps) { return <PrimaryButton {...props} secondary />; }

export function IconButton({ label, icon, onPress, disabled = false }: { label: string; icon: IconName; onPress: () => void; disabled?: boolean }) {
  const theme = useTheme();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} aria-disabled={disabled}
    onPress={onPress} style={({ pressed }) => [styles.iconButton, { backgroundColor: theme.backgroundSelected,
      opacity: disabled ? effects.disabledOpacity : pressed ? effects.pressedOpacity : 1 }]}>
    <Icon name={icon} />
  </Pressable>;
}

export function TextAction({ label, onPress }: { label: string; onPress: () => void }) {
  return <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => ({ minHeight: sizing.touch, justifyContent: 'center', opacity: pressed ? effects.pressedOpacity : 1 })}>
    <ThemedText type="smallBold" themeColor="accent">{label}</ThemedText>
  </Pressable>;
}
export function SegmentedControl<T extends string>({ options, value, onChange, label }: {
  options: readonly T[]; value: T | null; onChange: (value: T) => void; label: string;
}) {
  const theme = useTheme();
  return <View accessibilityLabel={label} style={[styles.segmented, { backgroundColor: theme.backgroundSelected }]}>
    {options.map((option) => <Pressable key={option} accessibilityRole="radio" aria-checked={value === option} accessibilityState={{ checked: value === option }}
      onPress={() => onChange(option)} style={({ pressed }) => [styles.segment, {
        backgroundColor: value === option ? theme.backgroundElement : palette.transparent,
        boxShadow: value === option ? shadows.selected : undefined,
        borderColor: value === option ? theme.identity.pastel : palette.transparent,
        opacity: pressed ? effects.pressedOpacity : 1 }]}>
      <ThemedText type="smallBold" themeColor={value === option ? 'accent' : 'textSecondary'}>{option}</ThemedText>
    </Pressable>)}
  </View>;
}
export function Badge({ label, warm = false }: { label: string; warm?: boolean }) {
  const theme = useTheme();
  return <View style={[styles.badge, { backgroundColor: warm ? theme.warm : theme.backgroundSelected }]}>
    <ThemedText style={typography.caption} themeColor={warm ? 'warmText' : 'accent'}>{label}</ThemedText>
  </View>;
}
export function CompletionToggle({ completed, label, onPress }: { completed: boolean; label: string; onPress: () => void }) {
  const theme = useTheme();
  return <Pressable accessibilityRole="checkbox" accessibilityLabel={label} aria-checked={completed} accessibilityState={{ checked: completed }}
    onPress={onPress} style={({ pressed }) => [styles.toggleTarget, { transform: [{ scale: pressed ? 0.93 : 1 }] }]}>
    <View style={[styles.check, { borderColor: completed ? theme.identity.pastel : theme.border,
      backgroundColor: completed ? theme.backgroundSelected : theme.backgroundElement, boxShadow: completed ? shadows.selected : undefined }]}>
      {completed && <Icon name="check" size={17} />}
    </View>
  </Pressable>;
}
const styles = StyleSheet.create({
  button: { minHeight: sizing.touch + space.xs, flexDirection: 'row', gap: space.sm, paddingHorizontal: space.xxl, paddingVertical: space.md, borderRadius: radii.control, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  iconButton: { width: sizing.touch, height: sizing.touch, borderRadius: radii.control, alignItems: 'center', justifyContent: 'center' },
  segmented: { flexDirection: 'row', flexWrap: 'wrap', padding: space.xs, gap: space.xs, borderRadius: radii.control + space.xs },
  segment: { flexGrow: 1, minHeight: sizing.touch, paddingHorizontal: space.md, paddingVertical: space.sm, alignItems: 'center', justifyContent: 'center', borderRadius: radii.control, borderWidth: 1 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: space.md, paddingVertical: space.xs, borderRadius: radii.pill },
  toggleTarget: { width: sizing.touch, height: sizing.touch, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  check: { width: space.section, height: space.section, borderRadius: radii.small, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});
