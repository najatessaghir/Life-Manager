import { createContext, useContext, useReducer, type Dispatch, type PropsWithChildren } from 'react';

import { createDemoState } from './data';
import { demoReducer, type DemoAction, type DemoState } from './model';

const DemoContext = createContext<{ state: DemoState; dispatch: Dispatch<DemoAction> } | null>(null);

export function DemoProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(demoReducer, undefined, () => createDemoState());
  return <DemoContext value={{ state, dispatch }}>{children}</DemoContext>;
}

export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error('useDemo must be used inside DemoProvider');
  return context;
}
