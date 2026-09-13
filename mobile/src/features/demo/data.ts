import { dateKey, type DemoState } from './model';

export function createDemoState(now = new Date()): DemoState {
  const today = dateKey(now);
  const previous = (days: number) => {
    const date = new Date(now);
    date.setDate(date.getDate() - days);
    return dateKey(date);
  };
  return {
    today,
    energy: null,
    notifications: true,
    tasks: [
      { id: 'breakfast', date: today, time: '08:00', title: 'Breakfast', category: 'Personal', priority: 'Low', completed: true },
      { id: 'work', date: today, time: '09:00', title: 'Work', category: 'Work', priority: 'High', completed: true },
      { id: 'lunch', date: today, time: '12:30', title: 'Lunch', category: 'Personal', priority: 'Low', completed: false },
      { id: 'walk', date: today, time: '17:30', title: 'Walk', category: 'Wellness', priority: 'Medium', completed: false },
      { id: 'study', date: today, time: '19:00', title: 'Study', category: 'Learning', priority: 'High', completed: false },
    ],
    habits: [
      { id: 'water', name: 'Drink water', description: 'A little hydration, all day long', symbol: '◒', completedDates: [previous(1), previous(2), previous(4)], progress: { value: 4, target: 8, unit: 'glasses' } },
      { id: 'exercise', name: 'Exercise', description: 'Make a little room for movement', symbol: '↗', completedDates: [today, previous(2), previous(3), previous(5)] },
      { id: 'read', name: 'Read 20 min', description: 'A few pages just for you', symbol: '▤', completedDates: [previous(1), previous(3), previous(4)] },
      { id: 'walk-habit', name: 'Walk', description: 'Fresh air and a change of pace', symbol: '⌁', completedDates: [previous(1), previous(2), previous(3), previous(5)] },
    ],
    meals: [
      { kind: 'Breakfast', time: '08:00', name: 'Yogurt & berry bowl', description: 'Greek yogurt, berries & granola' },
      { kind: 'Lunch', time: '12:30', name: 'Roasted veggie bowl', description: 'Quinoa, seasonal vegetables & tahini' },
      { kind: 'Snack', time: '16:00', name: null, description: 'Something small to keep you going' },
      { kind: 'Dinner', time: '20:00', name: 'Lemon herb salmon', description: 'With roasted potatoes & greens' },
    ],
  };
}

export const mockProfile = {
  name: 'Najat',
  initials: 'NA',
  goals: ['Build a balanced routine', 'Move a little every day', 'Make time to learn'],
  routine: ['Wake up · 07:00', 'Work · 09:00–17:00', 'Wind down · 22:00'],
  food: ['Mediterranean', 'Mostly home-cooked', 'No dietary restrictions'],
  interests: ['Reading', 'Walking', 'Cooking', 'Personal growth'],
};
