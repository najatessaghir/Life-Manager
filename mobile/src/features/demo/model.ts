export type Energy = 'Low' | 'Normal' | 'High';
export type Category = 'Personal' | 'Work' | 'Wellness' | 'Learning';
export type Priority = 'Low' | 'Medium' | 'High';
export type MealKind = 'Breakfast' | 'Lunch' | 'Snack' | 'Dinner';

export interface Task {
  id: string;
  date: string;
  time: string;
  title: string;
  category: Category;
  priority: Priority;
  completed: boolean;
}

export interface Habit {
  id: string;
  name: string;
  description: string;
  symbol: string;
  completedDates: string[];
  progress?: { value: number; target: number; unit: string };
}

export interface Meal {
  kind: MealKind;
  time: string;
  name: string | null;
  description: string;
}

export interface DemoState {
  today: string;
  energy: Energy | null;
  tasks: Task[];
  habits: Habit[];
  meals: Meal[];
  notifications: boolean;
}

export type DemoAction =
  | { type: 'energy'; value: Energy }
  | { type: 'toggleHabit'; id: string }
  | { type: 'toggleTask'; id: string }
  | { type: 'addTask'; task: Task }
  | { type: 'planMeal'; kind: MealKind; name: string; time: string }
  | { type: 'notifications'; value: boolean };

export function dateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function dateFromKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
}

export function weekDates(key: string): string[] {
  const date = dateFromKey(key);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(date);
    day.setDate(day.getDate() + index);
    return dateKey(day);
  });
}

export function isValidTime(time: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
}

export function validateEntry(title: string, time: string): string | null {
  if (!title.trim()) return 'Please enter a name.';
  if (title.trim().length > 80) return 'Please keep the name to 80 characters.';
  if (!isValidTime(time)) return 'Use a time between 00:00 and 23:59 (HH:mm).';
  return null;
}

export function tasksForDate(tasks: Task[], date: string): Task[] {
  return tasks.filter((task) => task.date === date).sort((a, b) => a.time.localeCompare(b.time));
}

export function dailyProgress(state: DemoState): { completed: number; total: number; percent: number } {
  const tasks = tasksForDate(state.tasks, state.today);
  const completed = tasks.filter((task) => task.completed).length;
  return { completed, total: tasks.length, percent: tasks.length ? Math.round(completed / tasks.length * 100) : 0 };
}

export function demoReducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case 'energy': return { ...state, energy: action.value };
    case 'notifications': return { ...state, notifications: action.value };
    case 'toggleHabit': return {
      ...state,
      habits: state.habits.map((habit) => habit.id !== action.id ? habit : {
        ...habit,
        completedDates: habit.completedDates.includes(state.today)
          ? habit.completedDates.filter((date) => date !== state.today)
          : [...habit.completedDates, state.today],
      }),
    };
    case 'toggleTask': return {
      ...state,
      tasks: state.tasks.map((task) => task.id === action.id ? { ...task, completed: !task.completed } : task),
    };
    case 'addTask':
      if (validateEntry(action.task.title, action.task.time)) return state;
      return { ...state, tasks: [...state.tasks, { ...action.task, title: action.task.title.trim() }] };
    case 'planMeal':
      if (validateEntry(action.name, action.time)) return state;
      return {
        ...state,
        meals: state.meals.map((meal) => meal.kind === action.kind
          ? { ...meal, name: action.name.trim(), time: action.time, description: 'Your own plan' } : meal),
      };
  }
}
