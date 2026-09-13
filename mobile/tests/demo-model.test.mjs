import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

// Compile the pure domain module using the project's existing compiler; no test runtime dependency.
const source = readFileSync(new URL('../src/features/demo/model.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 } });
const { demoReducer, dailyProgress, tasksForDate, weekDates, dateKey, validateEntry } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);

function state() {
  return {
    today: '2026-09-13', energy: null, notifications: true,
    tasks: [
      { id: 'a', title: 'Walk', date: '2026-09-13', time: '17:30', completed: false, category: 'Wellness', priority: 'Low' },
      { id: 'b', title: 'Work', date: '2026-09-13', time: '09:00', completed: true, category: 'Work', priority: 'High' },
      { id: 'c', title: 'Read', date: '2026-09-14', time: '09:00', completed: false, category: 'Personal', priority: 'Low' },
    ],
    habits: [{ id: 'water', name: 'Drink water', completedDates: ['2026-09-12'] }],
    meals: [{ kind: 'Snack', name: null, time: '16:00', description: '' }],
  };
}

test('habit toggles preserve past days and can be undone without mutating input', () => {
  const initial = state();
  const done = demoReducer(initial, { type: 'toggleHabit', id: 'water' });
  assert.deepEqual(done.habits[0].completedDates, ['2026-09-12', '2026-09-13']);
  assert.deepEqual(initial.habits[0].completedDates, ['2026-09-12']);
  assert.deepEqual(demoReducer(done, { type: 'toggleHabit', id: 'water' }).habits, initial.habits);
});

test('task toggles update dashboard progress and exclude other dates', () => {
  assert.deepEqual(dailyProgress(state()), { completed: 1, total: 2, percent: 50 });
  assert.equal(dailyProgress(demoReducer(state(), { type: 'toggleTask', id: 'a' })).percent, 100);
  assert.equal(dailyProgress({ ...state(), tasks: [] }).percent, 0);
});

test('planner sorts tasks without changing source order', () => {
  const initial = state();
  assert.deepEqual(tasksForDate(initial.tasks, initial.today).map((task) => task.id), ['b', 'a']);
  assert.equal(initial.tasks[0].id, 'a');
  assert.deepEqual(tasksForDate(initial.tasks, '2026-09-15'), []);
});

test('weeks start Monday and cross month/year boundaries', () => {
  assert.deepEqual(weekDates('2027-01-01'), ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']);
  assert.equal(dateKey(new Date(2026, 8, 13, 23, 59)), '2026-09-13');
});

test('forms reject blank names and invalid times', () => {
  for (const time of ['24:00', '12:60', '9:00', 'abc']) assert.ok(validateEntry('Task', time));
  assert.ok(validateEntry('  ', '09:00'));
  assert.ok(validateEntry('a'.repeat(81), '09:00'));
  assert.equal(validateEntry(' Task ', '23:59'), null);
});

test('adding a task and planning a meal update local data with trimmed names', () => {
  const initial = state();
  const added = demoReducer(initial, { type: 'addTask', task: { ...initial.tasks[0], id: 'new', title: ' Stretch ', time: '08:00' } });
  assert.equal(added.tasks.length, 4);
  assert.equal(tasksForDate(added.tasks, initial.today)[0].title, 'Stretch');
  const planned = demoReducer(initial, { type: 'planMeal', kind: 'Snack', name: ' Apple ', time: '16:30' });
  assert.equal(planned.meals[0].name, 'Apple');
  assert.equal(planned.meals[0].time, '16:30');
  assert.equal(initial.meals[0].name, null);
  assert.equal(demoReducer(initial, { type: 'planMeal', kind: 'Snack', name: '', time: '25:00' }), initial);
});

test('energy and notification choices survive unrelated updates', () => {
  const selected = demoReducer(state(), { type: 'energy', value: 'Low' });
  const updated = demoReducer(selected, { type: 'notifications', value: false });
  assert.equal(updated.energy, 'Low');
  assert.equal(updated.notifications, false);
});
