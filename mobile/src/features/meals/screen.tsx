import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Badge, SecondaryButton, IconButton } from '@/components/ui/controls';
import { Icon, type IconName } from '@/components/ui/icon';
import { sizing, typography } from '@/constants/design-tokens';
import { FormField, FormSheet } from '@/components/ui/form-sheet';
import { Card, EmptyState, ScreenContainer, ui } from '@/components/ui/layout';
import { useMeals } from './use-meals';

export default function MealsScreen() {
  const meals = useMeals();
  return <ScreenContainer title="Something good on the menu." subtitle="Simple plans. Nourishing moments." action={<Badge label={`${meals.planned} OF 4 MEALS PLANNED`} />}>
    <Card tone="warm"><ThemedText style={ui.eyebrow}>ON THE MENU TODAY</ThemedText>
      <ThemedText type="subtitle">A little planning. Something to look forward to.</ThemedText>
      <ThemedText themeColor="textSecondary">Keep it simple, make it nourishing, and leave room for what you love.</ThemedText></Card>
    <View style={ui.grid}>{meals.meals.map((meal, index) => <Card key={meal.kind} style={[ui.column, { flexBasis: sizing.wideColumn }]}>
      <View style={ui.between}><View style={ui.row}><Icon name={(['today', 'meals', 'spark', 'moon'] as IconName[])[index]} />
        <ThemedText type="subtitle">{meal.kind}</ThemedText></View><Badge label={meal.time} /></View>
      {meal.name ? <><ThemedText style={{ ...typography.heading }}>{meal.name}</ThemedText>
        <ThemedText themeColor="textSecondary">{meal.description}</ThemedText>
        <View style={ui.between}><Badge label="Planned" /><IconButton icon="edit" label={`Edit ${meal.kind.toLowerCase()}`} onPress={() => meals.open(meal)} /></View></>
        : <EmptyState title="What's taking your fancy?" message={meal.description}
          action={<SecondaryButton label="Add meal" icon="plus" onPress={() => meals.open(meal)} />} />}
    </Card>)}</View>
    <FormSheet visible={meals.editing !== null} title={`Plan ${meals.editing?.kind.toLowerCase() ?? 'meal'}`}
      onClose={meals.close} onSave={meals.save} error={meals.error}>
      <FormField label="Meal name" value={meals.name} onChangeText={meals.setName} placeholder="Apple & almond butter" />
      <FormField label="Time (HH:mm)" value={meals.time} onChangeText={meals.setTime} time />
    </FormSheet>
  </ScreenContainer>;
}
