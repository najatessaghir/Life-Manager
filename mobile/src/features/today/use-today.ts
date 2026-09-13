import { mockProfile } from '@/features/demo/data';
import { dailyProgress, dateFromKey, tasksForDate, type Energy } from '@/features/demo/model';
import { useDemo } from '@/features/demo/provider';

export function useToday() {
  const { state, dispatch } = useDemo();
  return {
    name: mockProfile.name,
    date: dateFromKey(state.today).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
    progress: dailyProgress(state),
    tasks: tasksForDate(state.tasks, state.today),
    habitsDone: state.habits.filter((habit) => habit.completedDates.includes(state.today)).length,
    habitsTotal: state.habits.length,
    meals: state.meals,
    energy: state.energy,
    setEnergy: (value: Energy) => dispatch({ type: 'energy', value }),
    toggleTask: (id: string) => dispatch({ type: 'toggleTask', id }),
  };
}
