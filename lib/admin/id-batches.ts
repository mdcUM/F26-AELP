// Ids travel in the request URL, so long lists are sent in pieces.
const BATCH = 200;

/** Splits ids into batches, dropping repeats and anything that isn't a real id. */
export function idBatches(ids: number[]): number[][] {
  const unique = [...new Set(ids)].filter((id) => Number.isSafeInteger(id) && id > 0);
  return Array.from({ length: Math.ceil(unique.length / BATCH) }, (_, i) =>
    unique.slice(i * BATCH, (i + 1) * BATCH),
  );
}
