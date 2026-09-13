import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Badge, CompletionToggle } from '@/components/ui/controls';
import { Card, ui } from '@/components/ui/layout';
import type { Task } from '@/features/demo/model';
import { radii, space } from '@/constants/design-tokens';
import { useTheme } from '@/hooks/use-theme';

export function TaskCard({ task, onToggle }: { task: Task; onToggle: () => void }) {
  const theme = useTheme();
  return <Card style={{ padding: space.lg }}><View style={ui.row}>
    <View style={{ padding: space.sm, backgroundColor: theme.backgroundSelected, borderRadius: radii.small }}>
      <ThemedText type="smallBold" themeColor="accent">{task.time}</ThemedText>
    </View>
    <View style={[ui.grow, { gap: space.sm }]}>
      <ThemedText type="small" themeColor="textSecondary">{task.completed ? 'Completed' : 'Pending'}</ThemedText>
      <ThemedText style={{ fontWeight: '600', textDecorationLine: task.completed ? 'line-through' : 'none' }}>{task.title}</ThemedText>
      <View style={ui.wrap}><Badge label={task.category} /><Badge warm={task.priority === 'High'} label={`${task.priority} priority`} /></View>
    </View>
    <CompletionToggle completed={task.completed} label={`Complete ${task.title}`} onPress={onToggle} />
  </View></Card>;
}
