import { CSVWorkflowOlaGoogle } from '@/components/CSVWorkflowOlaGoogle';
import { CSVWorkflowOlaOnly } from '@/components/CSVWorkflowOlaOnly';
import { CSVWorkflowGoogleOnly } from '@/components/CSVWorkflowGoogleOnly';

type SolutionMode = 'ola-google' | 'ola' | 'google';

function getSolutionMode(): SolutionMode {
  const raw = (import.meta.env.VITE_SOLUTION_MODE as string | undefined)?.toLowerCase();
  if (raw === 'ola' || raw === 'google' || raw === 'ola-google') return raw;
  return 'ola-google';
}

export function CSVWorkflow() {
  const mode = getSolutionMode();

  if (mode === 'ola') return <CSVWorkflowOlaOnly />;
  if (mode === 'google') return <CSVWorkflowGoogleOnly />;
  return <CSVWorkflowOlaGoogle />;
}
