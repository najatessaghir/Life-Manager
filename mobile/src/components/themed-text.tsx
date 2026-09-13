import { Text, type TextProps } from 'react-native';
import { Fonts, type ThemeColor } from '@/constants/theme';
import { typography } from '@/constants/design-tokens';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'title' | 'small' | 'smallBold' | 'subtitle' | 'link' | 'linkPrimary' | 'code';
  themeColor?: ThemeColor;
};
export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();
  const variants = { default: typography.body, title: typography.title, small: typography.small,
    smallBold: typography.smallBold, subtitle: typography.heading, link: typography.smallBold,
    linkPrimary: typography.smallBold, code: typography.caption };
  return <Text style={[{ fontFamily: type === 'code' ? Fonts.mono : Fonts.sans,
    color: theme[themeColor ?? (type === 'linkPrimary' ? 'accent' : 'text')] }, variants[type], style]} {...rest} />;
}
