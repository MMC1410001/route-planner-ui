import { ArrowDown, ArrowUp, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { StopPoint } from '@/components/csv/types';

interface SelectedSequenceProps {
  selectedIndices: number[];
  stops: StopPoint[];
  onMove: (index: number, direction: 'up' | 'down') => void;
  onRemove: (index: number) => void;
}

export function SelectedSequence({
  selectedIndices,
  stops,
  onMove,
  onRemove,
}: SelectedSequenceProps) {
  const stopMap = new Map(stops.map((stop) => [stop.index, stop]));

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Chosen sequence</CardTitle>
      </CardHeader>
      <CardContent>
        {selectedIndices.length === 0 ? (
          <p className="text-sm text-muted-foreground">Choose stops to build sequence.</p>
        ) : (
          <div className="space-y-2">
            {selectedIndices.map((stopIndex, orderIndex) => {
              const stop = stopMap.get(stopIndex);
              return (
                <div
                  key={`${stopIndex}-${orderIndex}`}
                  className="flex items-center justify-between rounded-md border p-2 text-sm"
                >
                  <div>
                    <p className="font-medium">
                      {orderIndex + 1}) Stop idx {stopIndex}
                    </p>
                    {stop && (
                      <p className="text-xs text-muted-foreground">
                        ({stop.lat.toFixed(6)}, {stop.lng.toFixed(6)})
                      </p>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => onMove(orderIndex, 'up')}
                      disabled={orderIndex === 0}
                    >
                      <ArrowUp className="w-3 h-3" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => onMove(orderIndex, 'down')}
                      disabled={orderIndex === selectedIndices.length - 1}
                    >
                      <ArrowDown className="w-3 h-3" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => onRemove(orderIndex)}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
