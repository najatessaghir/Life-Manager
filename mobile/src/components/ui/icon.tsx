import Svg, { Circle, Path } from 'react-native-svg';

import { sizing } from '@/constants/design-tokens';
import { useTheme } from '@/hooks/use-theme';

const paths = {
  today: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  planner: 'M7 3v4m10-4v4M4 10h16M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M8 14h2m4 0h2m-8 3h2',
  habits: 'M20 11v1a8 8 0 1 1-4.7-7.3M8 11l4 4L21 5',
  meals: 'M4 3v6a2 2 0 0 0 4 0V3M6 3v18M18 3c-3 3-4 7-1 8h2M19 3v18',
  profile: 'M5 21v-2a7 7 0 0 1 14 0v2',
  arrow: 'M5 12h14m-5-5 5 5-5 5',
  plus: 'M12 5v14M5 12h14',
  edit: 'm15 5 4 4M4 20l4-1L20 7a2.8 2.8 0 0 0-4-4L4 15Z',
  check: 'm5 12 4 4L19 6',
  water: 'M12 3C10 7 5 11 5 15a7 7 0 0 0 14 0c0-4-5-8-7-12Z',
  book: 'M12 6v15M3 4c4-1 6 0 9 2 3-2 5-3 9-2v15c-4-1-6 0-9 2-3-2-5-3-9-2Z',
  walk: 'm14 8-3 5 5 3 1 5M11 13l-3 8m2-13-3 4H4m9-5 3 4h4',
  moon: 'M20 14a8 8 0 0 1-10-10A8 8 0 1 0 20 14Z',
  spark: 'm12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z',
} as const;
export type IconName = keyof typeof paths;

export function Icon({ name, size = sizing.icon, color }: { name: IconName; size?: number; color?: string }) {
  const theme = useTheme();
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color ?? theme.accent}
    strokeWidth={1.65} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ position: 'relative' }}>
    <Path d={paths[name]} />
    {name === 'today' && <Circle cx={12} cy={12} r={4} />}
    {name === 'profile' && <Circle cx={12} cy={7} r={4} />}
    {name === 'walk' && <Circle cx={14} cy={4} r={1.5} />}
  </Svg>;
}
