import { GoogleGenAI } from "@google/genai";

const CHAT_MODEL = "gemini-3.5-flash-lite";
/** Changing either of these means embedding everything again (npm run sprout) */
export const EMBEDDING_MODEL = "gemini-embedding-001";
export const DIMENSIONS = 768;

export type Turn = { who: "visitor" | "sprout"; text: string };

const client = () => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

/** One vector per text. Notes and questions get matching task types. */
export async function embed(
  texts: string[],
  taskType: "RETRIEVAL_DOCUMENT" | "QUESTION_ANSWERING",
  abortSignal?: AbortSignal,
) {
  const { embeddings } = await client().models.embedContent({
    model: EMBEDDING_MODEL,
    contents: texts,
    config: { taskType, outputDimensionality: DIMENSIONS, abortSignal },
  });
  const vectors = (embeddings ?? []).map(({ values }) => values ?? []);
  if (
    vectors.length !== texts.length ||
    vectors.some((vector) => vector.length !== DIMENSIONS)
  ) {
    throw new Error("Gemini returned embeddings of an unexpected shape");
  }
  return vectors;
}

/** Streams the reply, piece by piece. */
export async function* streamAnswer(
  instructions: string,
  turns: Turn[],
  signal: AbortSignal,
) {
  const events = await client().interactions.create(
    {
      model: CHAT_MODEL,
      system_instruction: instructions,
      input: turns.map(({ who, text }) => ({
        type: who === "visitor" ? ("user_input" as const) : ("model_output" as const),
        content: [{ type: "text" as const, text }],
      })),
      generation_config: { max_output_tokens: 800, thinking_level: "minimal" },
      // Don't keep visitors' chats on Google's side for later retrieval
      store: false,
      stream: true,
    },
    // A visitor is waiting: one retry, then say so
    { signal, maxRetries: 1 },
  );
  for await (const event of events) {
    if (event.event_type === "error") {
      throw new Error(event.error?.message ?? "Gemini stopped with an error");
    }
    if (event.event_type === "step.delta" && event.delta.type === "text") {
      yield event.delta.text;
    }
  }
}
