import { RouteSummaryOlaGoogle } from '@/components/RouteSummaryOlaGoogle';
import { RouteSummaryOlaOnly } from '@/components/RouteSummaryOlaOnly';
import { RouteSummaryGoogleOnly } from '@/components/RouteSummaryGoogleOnly';

type SolutionMode = 'ola-google' | 'ola' | 'google';

function getSolutionMode(): SolutionMode {
  const raw = (import.meta.env.VITE_SOLUTION_MODE as string | undefined)?.toLowerCase();
  if (raw === 'ola' || raw === 'google' || raw === 'ola-google') return raw;
  return 'ola-google';
}

export function RouteSummary() {
  const mode = getSolutionMode();

  if (mode === 'ola') return <RouteSummaryOlaOnly />;
  if (mode === 'google') return <RouteSummaryGoogleOnly />;
  return <RouteSummaryOlaGoogle />;
}
