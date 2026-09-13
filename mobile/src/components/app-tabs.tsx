import { Tabs } from 'expo-router/js-tabs';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/ui/icon';
import { pageAccents, palette, radii, shadows, sizing, space, type PageKey } from '@/constants/design-tokens';

function TabIcon({ page, focused }: { page: PageKey; focused: boolean }) {
  const accent = pageAccents[page];
  return <View style={{ width: 48, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: radii.pill,
    backgroundColor: focused ? accent.soft : palette.transparent }}>
    <Icon name={page} color={focused ? accent.strong : palette.muted} />
  </View>;
}
export default function AppTabs() {
  const insets = useSafeAreaInsets();
  return <Tabs screenOptions={{ headerShown: false, tabBarLabelPosition: 'below-icon',
    tabBarInactiveTintColor: palette.muted,
    tabBarStyle: { backgroundColor: palette.surface, borderTopWidth: 0, height: sizing.tabHeight,
      paddingTop: space.sm, paddingBottom: space.sm, borderRadius: radii.card, boxShadow: shadows.nav,
      marginBottom: Math.max(insets.bottom, space.md), width: '94%', maxWidth: 760, alignSelf: 'center' },
    tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
  }}>
    {(['today', 'planner', 'habits', 'meals', 'profile'] as const).map((page) =>
      <Tabs.Screen key={page} name={page === 'today' ? 'index' : page} options={{
        title: pageAccents[page].name, tabBarAccessibilityLabel: pageAccents[page].name,
        tabBarActiveTintColor: pageAccents[page].strong,
        tabBarIcon: ({ focused }) => <TabIcon page={page} focused={focused} />,
      }} />)}
  </Tabs>;
}
