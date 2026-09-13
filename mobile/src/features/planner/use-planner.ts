import { useState } from 'react';

import { tasksForDate, validateEntry, weekDates, type Category, type Priority } from '@/features/demo/model';
import { useDemo } from '@/features/demo/provider';

export function usePlanner() {
  const { state, dispatch } = useDemo();
  const [view, setView] = useState<'Day' | 'Week'>('Day');
  const [selectedDate, setSelectedDate] = useState(state.today);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('09:00');
  const [category, setCategory] = useState<Category>('Personal');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [error, setError] = useState<string | null>(null);
  const date = view === 'Day' ? state.today : selectedDate;
  function save() {
    const message = validateEntry(title, time);
    setError(message);
    if (message) return;
    dispatch({ type: 'addTask', task: {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2)}`, date, title, time, category, priority, completed: false,
    } });
    setAdding(false);
  }
  function open() {
    setTitle(''); setTime('09:00'); setCategory('Personal'); setPriority('Medium'); setError(null); setAdding(true);
  }
  return {
    view, setView, date, today: state.today, selectedDate, setSelectedDate,
    week: weekDates(state.today).map((day) => ({ date: day, count: tasksForDate(state.tasks, day).length })),
    tasks: tasksForDate(state.tasks, date), adding, open, close: () => setAdding(false),
    title, setTitle, time, setTime, category, setCategory, priority, setPriority, error, save,
    toggleTask: (id: string) => dispatch({ type: 'toggleTask', id }),
  };
}
