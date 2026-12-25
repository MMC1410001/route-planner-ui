import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import type { StopPoint } from '@/components/csv/types';

interface StopsSelectorProps {
  stops: StopPoint[];
  selectedIndices: number[];
  maxSelectable: number;
  onToggle: (index: number) => void;
}

export function StopsSelector({
  stops,
  selectedIndices,
  maxSelectable,
  onToggle,
}: StopsSelectorProps) {
  const selectedSet = new Set(selectedIndices);
  const limitReached = selectedIndices.length >= maxSelectable;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Stops for selected employee</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Max stops allowed: 10 (round trip: 9). Current limit: {maxSelectable}
        </p>
        <div className="max-h-72 overflow-y-auto space-y-1">
          {stops.map((stop) => {
            const checked = selectedSet.has(stop.index);
            const disabled = !checked && limitReached;
            return (
              <label
                key={stop.index}
                className={`flex items-center gap-3 rounded-md border p-2 text-sm ${
                  disabled ? 'opacity-60' : 'cursor-pointer'
                }`}
              >
                <Checkbox
                  checked={checked}
                  disabled={disabled}
                  onCheckedChange={() => onToggle(stop.index)}
                />
                <span className="font-medium">Stop #{stop.index}</span>
                <span className="text-muted-foreground truncate">
                  ({stop.lat.toFixed(6)}, {stop.lng.toFixed(6)})
                </span>
              </label>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
