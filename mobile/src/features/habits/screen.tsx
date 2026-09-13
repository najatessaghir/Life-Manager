import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Badge, CompletionToggle } from '@/components/ui/controls';
import { Card, ProgressBar, ScreenContainer, ui } from '@/components/ui/layout';
import { dateFromKey } from '@/features/demo/model';
import { useTheme } from '@/hooks/use-theme';
import { ProgressRing } from '@/components/ui/progress-ring';
import { Icon, type IconName } from '@/components/ui/icon';
import { radii, sizing, space, typography } from '@/constants/design-tokens';
import { useHabits } from './use-habits';

export default function HabitsScreen() {
  const { habits, today, completed, percent, toggle } = useHabits();
  const theme = useTheme();
  const habitIcons: Record<string, IconName> = { water: 'water', exercise: 'habits', read: 'book', 'walk-habit': 'walk' };
  return <ScreenContainer title="Small steps, lovely momentum." subtitle="Build a rhythm that feels like you.">
    <Card tone="soft"><View style={[ui.row, { flexWrap: 'wrap' }]}><ProgressRing small value={percent} center={`${completed}/${habits.length}`} label="Completed habits" /><View style={{ flex: 1, minWidth: 140, gap: space.sm }}><ThemedText style={ui.eyebrow}>TODAY’S MOMENTUM</ThemedText>
      <ThemedText type="subtitle">{completed} of {habits.length} habits completed</ThemedText></View>
      <ThemedText type="small" themeColor="textSecondary">Every small step counts.</ThemedText></View>
      </Card>
    <View style={ui.grid}>{habits.map((habit) => {
      const done = habit.done;
      const progress = habit.progress;
      return <Card key={habit.id} style={[ui.column, { flexBasis: sizing.wideColumn }]}>
        <View style={ui.row}>
          <View style={[ui.iconTile, { backgroundColor: theme.backgroundSelected }]}>
            <Icon name={habitIcons[habit.id] ?? 'habits'} /></View>
          <View style={ui.grow}><ThemedText type="subtitle">{habit.name}</ThemedText><ThemedText type="small" themeColor="textSecondary">{habit.description}</ThemedText></View>
          <CompletionToggle completed={done} label={`Complete ${habit.name}`} onPress={() => toggle(habit.id)} />
        </View>
        <Badge label={done ? '✓ Completed today' : 'Still time today'} />
        {progress && <View style={{ gap: space.sm }}><View style={ui.between}><ThemedText type="small" themeColor="textSecondary">Daily target</ThemedText>
          <ThemedText type="smallBold">{progress.value} / {progress.target} {progress.unit}</ThemedText></View>
          <ProgressBar value={habit.progressPercent} label={`${habit.name} progress`} /></View>}
        <View style={{ gap: space.md }}><ThemedText style={ui.eyebrow} themeColor="textSecondary">THIS WEEK</ThemedText>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.xs }}>
            {habit.week.map(({ date: day, checked, future }) => {
              return <View key={day} accessibilityLabel={`${dateFromKey(day).toDateString()}: ${checked ? 'completed' : future ? 'upcoming' : 'not completed'}`}
                style={{ alignItems: 'center', gap: space.sm }}>
                <ThemedText style={{ ...typography.caption }} themeColor="textSecondary">{dateFromKey(day).toLocaleDateString('en-US', { weekday: 'narrow' })}</ThemedText>
                <View style={{ width: sizing.weekDot, height: sizing.weekDot, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center', borderWidth: day === today ? 2 : 0,
                  borderColor: theme.accent, backgroundColor: checked ? theme.accent : theme.backgroundSelected, opacity: future ? 0.5 : 1 }}>
                  <ThemedText style={{ ...typography.caption, color: checked ? theme.backgroundElement : theme.textSecondary }}>{checked ? '✓' : '·'}</ThemedText>
                </View>
              </View>;
            })}
          </View>
        </View>
      </Card>;
    })}</View>
    <ThemedText type="small" themeColor="textSecondary">Tap a checkmark to update today. The outlined day is today; faded days are upcoming.</ThemedText>
  </ScreenContainer>;
}
