export interface IndexedItem<T> {
  item: T;
  index: number;
}

export function createBatches<T>(items: T[], roundTrip: boolean): T[][] {
  const batchSize = roundTrip ? 9 : 10;
  const batches: T[][] = [];

  for (let index = 0; index < items.length; index += batchSize) {
    batches.push(items.slice(index, index + batchSize));
  }

  if (batches.length > 1 && batches[batches.length - 1].length === 1) {
    const moved = batches[batches.length - 2].pop();
    if (moved !== undefined) {
      batches[batches.length - 1].unshift(moved);
    }
  }

  return batches;
}

export function createIndexedBatches<T>(items: T[], roundTrip: boolean): IndexedItem<T>[][] {
  return createBatches(
    items.map((item, index) => ({ item, index })),
    roundTrip
  );
}

export function formatBatchLabel(batchNumber: number, start: number, end: number): string {
  return `Batch ${batchNumber}: locations ${start}-${end}`;
}
