import AppTabs from '@/components/app-tabs';
import { DemoProvider } from '@/features/demo/provider';

export default function TabLayout() {
  return <DemoProvider><AppTabs /></DemoProvider>;
}
