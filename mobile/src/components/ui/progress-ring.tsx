import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { clampProgress, sizing, typography } from '@/constants/design-tokens';
import { useTheme } from '@/hooks/use-theme';

export function ProgressRing({ value, label, small = false, center }: { value: number; label: string; small?: boolean; center?: string }) {
  const theme = useTheme();
  const percent = clampProgress(value);
  const size = small ? sizing.ringSmall : sizing.ring;
  const radius = (size - sizing.ringStroke * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  return <View accessibilityRole="progressbar" accessibilityLabel={label}
    aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(percent)}
    accessibilityValue={{ min: 0, max: 100, now: Math.round(percent) }} style={{ width: size, height: size, flexShrink: 0 }}>
    <Svg width={size} height={size} aria-hidden>
      <Circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={theme.backgroundSelected} strokeWidth={sizing.ringStroke} />
      {percent > 0 && <Circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={theme.accent}
        strokeWidth={sizing.ringStroke} strokeLinecap="round" strokeDasharray={`${circumference} ${circumference}`}
        strokeDashoffset={circumference * (1 - percent / 100)} transform={`rotate(-90 ${size / 2} ${size / 2})`} />}
    </Svg>
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
      <ThemedText style={small ? typography.heading : typography.title}>{center ?? `${Math.round(percent)}%`}</ThemedText>
      {!small && <ThemedText type="small" themeColor="textSecondary">complete</ThemedText>}
    </View>
  </View>;
}
