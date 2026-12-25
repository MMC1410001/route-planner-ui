import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { OptimizeResponse } from '@/lib/api';

interface ResultPanelOlaProps {
  result: OptimizeResponse;
}

export function ResultPanelOla({ result }: ResultPanelOlaProps) {
  const distance = typeof result.total_distance_km === 'number' ? result.total_distance_km : 0;
  const time = typeof result.total_time_minutes === 'number' ? result.total_time_minutes : 0;

  const handleDownloadRaw = () => {
    if (!result.raw_result) return;
    const blob = new Blob([JSON.stringify(result.raw_result, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ola_raw_result_${result.employee_id}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="border-success/30 bg-success/5">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Ola optimization result</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm">
          Distance: <strong>{distance.toFixed(2)} km</strong> | Time: <strong>{time.toFixed(1)} min</strong>
        </p>
        <div className="rounded-lg border bg-background p-3">
          <p className="font-medium">Ola route preview (to be rendered using Ola Web SDK)</p>
          <div className="mt-2 space-y-1 text-sm max-h-48 overflow-y-auto">
            {result.optimized_locations.map(([lat, lng], index) => (
              <p key={`${lat}-${lng}-${index}`}>
                {index + 1}. ({lat.toFixed(6)}, {lng.toFixed(6)})
              </p>
            ))}
          </div>
        </div>
        <Button variant="outline" onClick={handleDownloadRaw} disabled={!result.raw_result}>
          <Download className="w-4 h-4 mr-2" />
          Download raw result
        </Button>
      </CardContent>
    </Card>
  );
}
