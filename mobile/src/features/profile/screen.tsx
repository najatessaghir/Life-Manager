import { radii, sizing, space } from '@/constants/design-tokens';
import { Switch, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Badge, SecondaryButton } from '@/components/ui/controls';
import { useAuth } from '@/features/auth/provider';
import { Card, ScreenContainer, SectionHeader, ui } from '@/components/ui/layout';
import { mockProfile } from '@/features/demo/data';
import { useDemo } from '@/features/demo/provider';
import { useTheme } from '@/hooks/use-theme';

function ProfileSection({ title, values }: { title: string; values: string[] }) {
  return <Card><SectionHeader title={title} />{values.map((value) => <View key={value} style={ui.row}>
    <ThemedText themeColor="accent">·</ThemedText><ThemedText style={ui.grow}>{value}</ThemedText></View>)}</Card>;
}

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const { state, dispatch } = useDemo();
  const theme = useTheme();
  return <ScreenContainer title="Your own little corner." subtitle="Your priorities, preferences, and everyday rhythm.">
    <Card tone="soft"><View style={ui.row}>
      <View style={{ width: sizing.avatar, height: sizing.avatar, borderRadius: radii.card, backgroundColor: theme.identity.pastel, alignItems: 'center', justifyContent: 'center' }}>
        <ThemedText type="subtitle" style={{ color: theme.accent }}>{mockProfile.initials}</ThemedText></View>
      <View style={[ui.grow, { gap: space.xs }]}><ThemedText type="subtitle">{mockProfile.name}’s space</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">Building a life with a little more balance.</ThemedText></View>
      </View><Badge label="Sample profile" /></Card>
    <View style={ui.grid}><View style={ui.column}>
      <ProfileSection title="Goals" values={mockProfile.goals} />
      <ProfileSection title="Routine" values={mockProfile.routine} />
      <ProfileSection title="Food preferences" values={mockProfile.food} />
    </View><View style={ui.column}>
      <Card><SectionHeader title="Interests" /><View style={ui.wrap}>{mockProfile.interests.map((interest) => <Badge key={interest} label={interest} />)}</View></Card>
      <Card><SectionHeader title="Notifications" />
        <View style={ui.row}><View style={ui.grow}><ThemedText>Daily reminders</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">{state.notifications ? 'Enabled in this preview' : 'Disabled in this preview'}</ThemedText></View>
          <Switch accessibilityLabel="Daily reminders preview" value={state.notifications} onValueChange={(value) => dispatch({ type: 'notifications', value })}
            trackColor={{ false: theme.border, true: theme.accent }} /></View>
        <ThemedText type="small" themeColor="textSecondary">Preview preference only. No notifications are sent.</ThemedText>
      </Card>
      <Card><SectionHeader title="Privacy" /><ThemedText>Your day stays with you.</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">This preview uses sample data held in memory. Changes reset when you reload the app.</ThemedText></Card>
      <Card><SectionHeader title="Account" />
        <ThemedText type="small" themeColor="textSecondary">{user?.email}</ThemedText>
        <SecondaryButton label="Log out" onPress={logout} /></Card>
    </View></View>
  </ScreenContainer>;
}
