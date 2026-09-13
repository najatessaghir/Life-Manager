import { useState } from 'react';

import { validateEntry, type Meal } from '@/features/demo/model';
import { useDemo } from '@/features/demo/provider';

export function useMeals() {
  const { state, dispatch } = useDemo();
  const [editing, setEditing] = useState<Meal | null>(null);
  const [name, setName] = useState('');
  const [time, setTime] = useState('');
  const [error, setError] = useState<string | null>(null);
  function open(meal: Meal) {
    setName(meal.name ?? ''); setTime(meal.time); setError(null); setEditing(meal);
  }
  function save() {
    const message = validateEntry(name, time);
    setError(message);
    if (message || !editing) return;
    dispatch({ type: 'planMeal', kind: editing.kind, name, time });
    setEditing(null);
  }
  return { meals: state.meals, planned: state.meals.filter((meal) => meal.name).length,
    editing, open, close: () => setEditing(null), name, setName, time, setTime, error, save };
}
