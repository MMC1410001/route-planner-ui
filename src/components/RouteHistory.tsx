import { HistoryPanel } from '@/components/csv/HistoryPanel';
import { useRouteStore } from '@/store/routeStore';

export function RouteHistory() {
  const { showHistory } = useRouteStore();
  if (!showHistory) return null;
  return <HistoryPanel />;
}
