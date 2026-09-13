import { usePathname } from 'expo-router';
import { Colors } from '@/constants/theme';
import { pageAccents, pageFromPath } from '@/constants/design-tokens';

export function useTheme() {
  const page = pageFromPath(usePathname());
  const identity = pageAccents[page];
  return { ...Colors.light, accent: identity.strong, backgroundSelected: identity.soft, identity, page };
}
