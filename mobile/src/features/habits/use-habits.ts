import { weekDates } from '@/features/demo/model';
import { useDemo } from '@/features/demo/provider';

export function useHabits() {
  const { state, dispatch } = useDemo();
  const week = weekDates(state.today);
  const completed = state.habits.filter((habit) => habit.completedDates.includes(state.today)).length;
  return {
    habits: state.habits.map((habit) => {
      const done = habit.completedDates.includes(state.today);
      const progress = habit.progress ? { ...habit.progress, value: done ? habit.progress.target : habit.progress.value } : undefined;
      return { ...habit, done, progress,
        progressPercent: progress ? progress.value / progress.target * 100 : 0,
        week: week.map((date) => ({ date, checked: habit.completedDates.includes(date), future: date > state.today })),
      };
    }),
    today: state.today, completed, percent: state.habits.length ? completed / state.habits.length * 100 : 0,
    toggle: (id: string) => dispatch({ type: 'toggleHabit', id }),
  };
}
