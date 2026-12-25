import { Navigation } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { OptimizeResponse } from '@/lib/api';

interface ResultPanelGoogleProps {
  result: OptimizeResponse;
  title?: string;
  helperText?: string;
}

export function ResultPanelGoogle({
  result,
  title = 'Google optimization result',
  helperText = 'On desktop it may show preview; on mobile it opens navigation.',
}: ResultPanelGoogleProps) {
  const batch = result.batches?.[0] || result;
  const distance = typeof result.total_distance_km === 'number' ? result.total_distance_km : 0;
  const time = typeof result.total_time_minutes === 'number' ? result.total_time_minutes : 0;
  const mapsUrl = batch.google_maps_url || result.google_maps_url;
  const batchNumber =
    typeof batch.batch_number === 'number'
      ? batch.batch_number
      : typeof result.batch_number === 'number'
      ? result.batch_number
      : null;

  return (
    <Card className="border-success/30 bg-success/5">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm">
          Distance: <strong>{distance.toFixed(2)} km</strong> | Time: <strong>{time.toFixed(1)} min</strong>
        </p>
        {mapsUrl ? (
          <Button onClick={() => window.open(mapsUrl, '_blank')}>
            <Navigation className="w-4 h-4 mr-2" />
            {batchNumber ? `Open Batch ${batchNumber} in Google Maps` : 'Open in Google Maps'}
          </Button>
        ) : (
          <p className="text-sm text-muted-foreground">Google Maps URL not available.</p>
        )}
        <p className="text-xs text-muted-foreground">{helperText}</p>
      </CardContent>
    </Card>
  );
}
