import { radii, space, typography } from '@/constants/design-tokens';
import { Pressable, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { PrimaryButton, SegmentedControl } from '@/components/ui/controls';
import { FormField, FormSheet } from '@/components/ui/form-sheet';
import { Card, EmptyState, ScreenContainer, SectionHeader, ui } from '@/components/ui/layout';
import { dateFromKey } from '@/features/demo/model';
import { useTheme } from '@/hooks/use-theme';
import { TaskCard } from './task-card';
import { usePlanner } from './use-planner';

export default function PlannerScreen() {
  const planner = usePlanner();
  const theme = useTheme();
  return <ScreenContainer title="Make room for your day." subtitle="A little intention goes a long way."
    action={<PrimaryButton label="Add task" icon="plus" onPress={planner.open} />}>
    <View style={{ maxWidth: 320 }}><SegmentedControl label="Planner view" options={['Day', 'Week']} value={planner.view} onChange={planner.setView} /></View>
    {planner.view === 'Week' && <Card>
      <SectionHeader title="This week" detail="Choose a day to see its plan." />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}>
        {planner.week.map((day) => <Pressable key={day.date} onPress={() => planner.setSelectedDate(day.date)}
          accessibilityRole="button" aria-pressed={day.date === planner.selectedDate} accessibilityState={{ selected: day.date === planner.selectedDate }}
          accessibilityLabel={`${dateFromKey(day.date).toDateString()}, ${day.count} activities`}
          style={{ flexGrow: 1, minWidth: 34, paddingVertical: 12, gap: space.sm, borderRadius: radii.control, alignItems: 'center',
            backgroundColor: day.date === planner.selectedDate ? theme.backgroundSelected : theme.background }}>
          <ThemedText style={{ ...typography.caption }}>{dateFromKey(day.date).toLocaleDateString('en-US', { weekday: 'short' })}</ThemedText>
          <ThemedText type="smallBold">{dateFromKey(day.date).getDate()}</ThemedText>
          <ThemedText style={{ ...typography.caption }} themeColor="textSecondary">{day.count} tasks</ThemedText>
        </Pressable>)}
      </View>
    </Card>}
    <SectionHeader title={planner.date === planner.today ? "Today's schedule" : dateFromKey(planner.date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
      detail={`${planner.tasks.length} activities · A plan with room to breathe`} />
    <View style={ui.grid}><View style={[ui.column, { flexGrow: 2 }]}>
      {planner.tasks.length ? planner.tasks.map((task) => <TaskCard key={task.id} task={task} onToggle={() => planner.toggleTask(task.id)} />)
        : <Card><EmptyState title="A fresh page" message="Nothing planned for this day yet."
          action={<PrimaryButton label="+ Add the first task" onPress={planner.open} />} /></Card>}
    </View><View style={ui.column}><Card tone="warm">
      <ThemedText style={ui.eyebrow}>LEAVE A LITTLE SPACE</ThemedText>
      <ThemedText type="subtitle">Your day doesn’t need to be full to feel fulfilling.</ThemedText>
      <ThemedText themeColor="textSecondary">A short walk, a proper lunch, a moment to pause. They belong in your plan, too.</ThemedText>
    </Card></View></View>
    <FormSheet visible={planner.adding} title="Add a task" onClose={planner.close} onSave={planner.save} error={planner.error}>
      <ThemedText type="small" themeColor="textSecondary">{dateFromKey(planner.date).toDateString()}</ThemedText>
      <FormField label="Task name" value={planner.title} onChangeText={planner.setTitle} placeholder="What would you like to do?" />
      <FormField label="Time (HH:mm)" value={planner.time} onChangeText={planner.setTime} time />
      <ThemedText type="smallBold">Category</ThemedText>
      <SegmentedControl label="Task category" options={['Personal', 'Work', 'Wellness', 'Learning']} value={planner.category} onChange={planner.setCategory} />
      <ThemedText type="smallBold">Priority</ThemedText>
      <SegmentedControl label="Task priority" options={['Low', 'Medium', 'High']} value={planner.priority} onChange={planner.setPriority} />
    </FormSheet>
  </ScreenContainer>;
}
