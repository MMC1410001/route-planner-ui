import { Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface OptimizeButtonProps {
  disabled: boolean;
  optimizing: boolean;
  optimized: boolean;
  selectedCount: number;
  onClick: () => void;
}

export function OptimizeButton({
  disabled,
  optimizing,
  optimized,
  selectedCount,
  onClick,
}: OptimizeButtonProps) {
  return (
    <Button onClick={onClick} disabled={disabled} className="w-full" size="lg">
      {optimizing ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Optimizing...
        </>
      ) : optimized ? (
        <>
          <Check className="w-4 h-4 mr-2" />
          Route Optimized
        </>
      ) : (
        `Optimize selected stops (${selectedCount})`
      )}
    </Button>
  );
}
