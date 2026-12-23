/**
 * Builds content/sprout-index.json, what Sprout searches. Only new or changed
 * pieces are sent to Gemini.
 *
 *   npm run sprout            fails loudly if something is wrong
 *   (npm run build)           runs it with --soft: a problem keeps the old index
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { getChunks } from "../lib/sprout/chunks";
import { DIMENSIONS, embed, EMBEDDING_MODEL } from "../lib/sprout/gemini";
import type { SproutIndex } from "../lib/sprout/search";

const FILE = path.join(process.cwd(), "content/sprout-index.json");
const BATCH = 50;
const soft = process.argv.includes("--soft");

const hashOf = (text: string) =>
  createHash("sha256").update(text).digest("hex").slice(0, 16);

async function main() {
  const saved: SproutIndex = JSON.parse(fs.readFileSync(FILE, "utf8"));
  const reusable = new Map(
    saved.model === EMBEDDING_MODEL && saved.dimensions === DIMENSIONS
      ? saved.chunks.map((chunk) => [chunk.hash, chunk.vector])
      : [],
  );
  const chunks = getChunks().map((chunk) => ({ ...chunk, hash: hashOf(chunk.text) }));
  const missing = chunks.filter((chunk) => !reusable.has(chunk.hash));

  if (missing.length > 0) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error(`GEMINI_API_KEY isn't set (${missing.length} pieces to embed)`);
    }
    for (let i = 0; i < missing.length; i += BATCH) {
      const batch = missing.slice(i, i + BATCH);
      const vectors = await embed(batch.map(({ text }) => text), "RETRIEVAL_DOCUMENT");
      batch.forEach(({ hash }, j) =>
        // Five decimals are plenty, and keep the file small
        reusable.set(hash, vectors[j].map((n) => Number(n.toFixed(5)))),
      );
    }
  }

  // One chunk per line, so a git diff shows which ones changed
  const lines = chunks.map((chunk) =>
    JSON.stringify({ ...chunk, vector: reusable.get(chunk.hash) }),
  );
  fs.writeFileSync(
    FILE,
    `{"model":"${EMBEDDING_MODEL}","dimensions":${DIMENSIONS},"chunks":[\n${lines.join(",\n")}\n]}\n`,
  );
  console.log(`✿ Sprout knows ${chunks.length} things (${missing.length} new or changed)`);
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  console.warn(`✿ Sprout's index was not updated: ${message}`);
  if (!soft) process.exit(1);
});
