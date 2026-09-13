# Warm pastel visual identity

The mobile preview uses a consistent light appearance, including when the device uses
dark mode. An off-white canvas, white cards, dark plum-neutral typography, and a common
spacing/radius scale connect the five areas.

## Tokens

`mobile/src/constants/design-tokens.ts` owns the palette, per-page accents, gradient
stops, typography, spacing, radii, shadows, glow values, and shared sizing.
`useTheme` selects the page palette from the Expo Router path. `theme.ts` supplies the
shared font family and compatibility colors for existing themed primitives.

| Area | Pastel | Readable accent |
| --- | --- | --- |
| Today | Lavender `#D9C9EF` | `#60477F` |
| Planner | Sky blue `#BEDCEF` | `#2C607F` |
| Habits | Mint `#BDE2D0` | `#2B604C` |
| Meals | Peach `#F1CDB3` | `#78472F` |
| Profile | Blush `#EAC6D4` | `#7A4259` |

## Surfaces and depth

Ordinary cards stay white with a 26px radius, a subtle border, and a 4.5% opacity shadow.
Highlighted cards use a gentle diagonal gradient from the page tint to near-white.
Primary buttons use a slightly stronger two-stop pastel gradient with dark accent text.
They receive a restrained page-colored glow; cards do not glow. Navigation and modal
surfaces use slightly deeper neutral shadows. SVG gradients, line icons, and progress
rings share one Expo-compatible dependency: `react-native-svg`.

## Components

- `ScreenContainer`, `Card`, `SectionHeader`, `EmptyState`: responsive shared layout.
- `ProgressRing`: daily completion and habit summaries; clamped 0–100 values, rounded
  stroke caps, numeric labels, accessible progress semantics; zero shows only the track.
- `ProgressBar`: compact water progress with matching accessible semantics.
- `PrimaryButton`, `SecondaryButton`, `IconButton`, `TextAction`: four clear action levels.
  Primary and secondary buttons support disabled and pressed states. Icon-only actions
  require accessible labels. Press feedback uses a slight scale/opacity change without
  ongoing animation.
- `SegmentedControl`, `CompletionToggle`: tinted selections and explicit checked states.
- `FormSheet`, `FormField`: matching modal and input styling.
- `Icon`: a small consistent set of outline vectors; no platform emoji in navigation.

The bottom bar uses a white rounded surface, page-specific active icon pills and text,
safe-area spacing, and a soft neutral shadow. Content wraps to one column on phones and
multiple columns on wider previews. Interactive controls generally use 48px touch targets.

## Accessibility and checks

Dark text is used on pastel buttons. Automated tests check AA (4.5:1) contrast for base
copy and accent labels against the corresponding pastel surfaces and gradient endpoints.
Ring values remain readable text, and completion is communicated by checkmarks, status
labels, and accessibility states in addition to color. Disabled controls lower opacity
and reject presses. There are no decorative looping animations.

Run `npm test`, `npm run typecheck`, and `npm run lint` from `mobile/`.
All data and interactions remain local mock behavior; this redesign adds no persistence.
