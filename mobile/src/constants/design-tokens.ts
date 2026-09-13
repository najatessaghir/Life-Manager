// The single source of truth for the light pastel identity.
export const palette = {
  canvas: '#FAF8F5', surface: '#FFFFFF', ink: '#302E3B', muted: '#635C6B',
  border: '#ECE8EE', neutral: '#F3F0F4', white: '#FFFFFF',
  warm: '#FFF0E4', warmText: '#805333', danger: '#A13845',
  scrim: '#30263D66', shadow: '#342845', transparent: 'transparent',
} as const;

export const pageAccents = {
  today: { name: 'Today', strong: '#60477F', pastel: '#D9C9EF', soft: '#F1EAF9',
    gradient: ['#EAE0F7', '#FCF9FE'], action: ['#D7C4EF', '#E9DDF8'], glow: '#AD8CD82B' },
  planner: { name: 'Planner', strong: '#2C607F', pastel: '#BEDCEF', soft: '#EAF4FB',
    gradient: ['#DEEFFA', '#F8FCFE'], action: ['#BEDDEF', '#DCEEF9'], glow: '#79B5DA29' },
  habits: { name: 'Habits', strong: '#2B604C', pastel: '#BDE2D0', soft: '#E9F5EE',
    gradient: ['#DEF2E6', '#F8FCF9'], action: ['#BCE1CF', '#DCEFE3'], glow: '#77BA9629' },
  meals: { name: 'Meals', strong: '#78472F', pastel: '#F1CDB3', soft: '#FFF0E5',
    gradient: ['#FBE6D6', '#FFFCF8'], action: ['#F2CEB4', '#FAE5D4'], glow: '#DCA47729' },
  profile: { name: 'Profile', strong: '#7A4259', pastel: '#EAC6D4', soft: '#FAEDF2',
    gradient: ['#F5E0E9', '#FFFAFC'], action: ['#EAC6D5', '#F6E1EA'], glow: '#CB91A829' },
} as const;
export type PageKey = keyof typeof pageAccents;

export const space = { hair: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, section: 28, hero: 32, huge: 48, bottom: 40 } as const;
export const radii = { small: 10, control: 16, icon: 18, card: 26, hero: 30, pill: 999 } as const;
export const typography = {
  body: { fontSize: 15, lineHeight: 23, fontWeight: '400' },
  small: { fontSize: 13, lineHeight: 20, fontWeight: '400' },
  smallBold: { fontSize: 13, lineHeight: 20, fontWeight: '600' },
  title: { fontSize: 32, lineHeight: 40, fontWeight: '600', letterSpacing: -0.8 },
  heading: { fontSize: 20, lineHeight: 28, fontWeight: '600', letterSpacing: -0.3 },
  display: { fontSize: 38, lineHeight: 46, fontWeight: '600', letterSpacing: -1 },
  label: { fontSize: 11, lineHeight: 16, fontWeight: '600', letterSpacing: 1.4 },
  caption: { fontSize: 11, lineHeight: 16, fontWeight: '500' },
} as const;
export const shadows = {
  card: '0px 4px 18px rgba(52, 40, 69, 0.045)',
  raised: '0px 8px 26px rgba(52, 40, 69, 0.07)',
  nav: '0px 4px 28px rgba(52, 40, 69, 0.08)',
  selected: '0px 2px 7px rgba(52, 40, 69, 0.07)',
} as const;
export const effects = { pressedOpacity: 0.78, disabledOpacity: 0.45, pressedScale: 0.98, glowBlur: 18, glowOffset: 5 } as const;
export const sizing = { content: 1080, column: 330, wideColumn: 400, touch: 48, icon: 22, iconTile: 46, avatar: 64, weekDot: 29, tabHeight: 70, ring: 124, ringSmall: 76, ringStroke: 7, track: 6 } as const;

export function pageFromPath(path: string): PageKey {
  const first = path.split('/').filter(Boolean)[0];
  return first && Object.hasOwn(pageAccents, first) ? first as PageKey : 'today';
}

export function clampProgress(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
}
