import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { CompletionToggle, PrimaryButton, SegmentedControl, TextAction } from '@/components/ui/controls';
import { Card, ScreenContainer, SectionHeader, ui } from '@/components/ui/layout';
import { ProgressRing } from '@/components/ui/progress-ring';
import { Icon } from '@/components/ui/icon';
import { space } from '@/constants/design-tokens';
import { useToday } from './use-today';

export default function TodayScreen() {
  const today = useToday();
  const router = useRouter();
  return (
    <ScreenContainer title={`A lovely day ahead, ${today.name}.`} subtitle={today.date}>
      <View style={ui.grid}>
        <Card tone="soft" style={ui.column}>
          <View style={ui.between}><ThemedText style={ui.eyebrow}>YOUR DAY, AT A GLANCE</ThemedText><Icon name="today" /></View>
          <View style={[ui.row, { flexWrap: 'wrap', gap: space.xl }]}>
            <ProgressRing value={today.progress.percent} label="Daily activity progress" />
            <View style={{ flex: 1, minWidth: 120, gap: space.sm }}><ThemedText type="subtitle">A little progress. A little more balance.</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">{today.progress.completed} of {today.progress.total} activities completed</ThemedText></View></View>
          <PrimaryButton label="Plan my day" icon="arrow" onPress={() => router.push('/planner')} />
        </Card>
        <Card style={ui.column}>
          <SectionHeader title="How's your energy?" detail="Check in with yourself before you dive in." />
          <SegmentedControl label="Daily energy check-in" options={['Low', 'Normal', 'High']} value={today.energy} onChange={today.setEnergy} />
          <ThemedText type="small" themeColor="textSecondary" accessibilityLiveRegion="polite">
            {today.energy ? `${today.energy} energy noted. Make today work for you.` : 'No right or wrong answer. Just how you feel today.'}
          </ThemedText>
        </Card>
      </View>
      <View style={ui.grid}>
        <View style={[ui.column, { flexGrow: 1.4 }]}>
          <SectionHeader title="Your timeline" detail="One thing at a time."
            action={<TextAction label="View planner →" onPress={() => router.push('/planner')} />} />
          <Card>
            {today.tasks.map((task, index) => <View key={task.id} style={[ui.row, { paddingVertical: 5 }]}>
              <ThemedText type="small" themeColor="textSecondary" style={{ width: 46 }}>{task.time}</ThemedText>
              <CompletionToggle completed={task.completed} label={`Complete ${task.title}`} onPress={() => today.toggleTask(task.id)} />
              <View style={ui.grow}><ThemedText style={{ fontWeight: '600', textDecorationLine: task.completed ? 'line-through' : 'none' }}>{task.title}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">{task.completed ? 'Completed' : 'Pending'} · {task.category}</ThemedText></View>
              <ThemedText style={ui.eyebrow} themeColor="textSecondary">{String(index + 1).padStart(2, '0')}</ThemedText>
            </View>)}
          </Card>
        </View>
        <View style={ui.column}>
          <SectionHeader title="The little essentials" detail="Good habits. Good food." />
          <Card>
            <View style={ui.between}><ThemedText type="subtitle">Today’s habits</ThemedText><Icon name="habits" /></View>
            <View style={ui.row}><ProgressRing small value={today.habitsDone / today.habitsTotal * 100} center={`${today.habitsDone}/${today.habitsTotal}`} label="Today's habit progress" />
              <View style={ui.grow}><ThemedText type="smallBold">Little rituals, big difference.</ThemedText><ThemedText type="small" themeColor="textSecondary">{today.habitsDone} of {today.habitsTotal} completed today</ThemedText></View></View>
            <TextAction label="Keep your rhythm →" onPress={() => router.push('/habits')} />
          </Card>
          <Card>
            <SectionHeader title="On the menu" action={<TextAction label="Meals →" onPress={() => router.push('/meals')} />} />
            {today.meals.map((meal) => <View key={meal.kind} style={{ gap: space.xs }}>
              <ThemedText style={ui.eyebrow} themeColor="textSecondary">{meal.kind.toUpperCase()} · {meal.time}</ThemedText>
              <ThemedText type="small">{meal.name ?? 'A little room for a snack'}</ThemedText>
            </View>)}
          </Card>
        </View>
      </View>
    </ScreenContainer>
  );
}
