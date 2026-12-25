export type IndexedChunk = {
  id: string;
  text: string;
  /** Fingerprint of the text, to tell whether it needs embedding again */
  hash: string;
  vector: number[];
};

export type SproutIndex = {
  model: string;
  dimensions: number;
  chunks: IndexedChunk[];
};

/**
 * How closely two vectors point the same way: 1 is the same direction, 0 is
 * unrelated. An embedding turns meaning into a direction, so this compares
 * what two texts are about.
 */
export function cosineSimilarity(a: number[], b: number[]) {
  let dot = 0;
  let lengthA = 0;
  let lengthB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    lengthA += a[i] * a[i];
    lengthB += b[i] * b[i];
  }
  return dot / (Math.sqrt(lengthA) * Math.sqrt(lengthB) || 1);
}

const MAX_PAGE_TEXT = 12_000;

/** Everything on the visitor's page, in order, up to a length that keeps answers quick. */
export function pageChunks(chunks: IndexedChunk[], shows: (id: string) => boolean) {
  let length = 0;
  return chunks.filter(
    ({ id, text }) => shows(id) && (length += text.length) <= MAX_PAGE_TEXT,
  );
}

/** The k chunks closest to the question, best first. */
export function topChunks(question: number[], chunks: IndexedChunk[], k: number) {
  return chunks
    .map((chunk) => ({ chunk, score: cosineSimilarity(question, chunk.vector) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map(({ chunk }) => chunk);
}
