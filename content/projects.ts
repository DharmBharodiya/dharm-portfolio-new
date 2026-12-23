export type ProjectTag = "systems" | "ai";

export type Project = {
  name: string;
  what: string;
  metric: string;
  tag: ProjectTag;
  stack: string[];
  notes: string[];
  /** Part of the dither art shown on hover, as a CSS background-position */
  crop: string;
  /** Leave out until there is something public to link to */
  link?: { href: string; label: string };
};

export const projects: Project[] = [
  {
    name: "Nextin",
    crop: "80% 60%",
    what: "High-concurrency launch & waiting-room platform",
    metric: "0 oversold · 1,000 offers < 8 s",
    tag: "systems",
    stack: [
      "Next.js",
      "TypeScript",
      "PostgreSQL",
      "Supabase",
      "Drizzle",
      "k6",
      "Playwright",
    ],
    notes: [
      "Authenticated waiting rooms, scheduled admission and organizer dashboards for fair-access launches.",
      "Durable FIFO queues, ACID transactions and row-level locks: 1,000 invitation offers in under 8 s across two controlled load runs, with zero overselling.",
      "Idempotent claims collapse 100 concurrent requests into exactly one durable record (760 ms p95); 250 automated tests.",
    ],
    link: { href: "https://github.com/DharmBharodiya/nextin", label: "GitHub" },
  },
  {
    name: "Archive",
    crop: "10% 40%",
    what: "AI-powered second brain",
    metric: "Gemini, grounded in your notes",
    tag: "ai",
    stack: [
      "React",
      "TypeScript",
      "Node.js",
      "Express",
      "MongoDB",
      "Zod",
      "Cloudinary",
      "Gemini API",
    ],
    notes: [
      "One searchable, shareable library for notes, links and media.",
      "Gemini chat grounded in each person's saved content.",
      "Zod validation and authenticated sessions on every route; optimistic UI keeps it fast.",
    ],
    link: { href: "https://secondbrain-mocha.vercel.app/", label: "Live demo" },
  },
  {
    name: "Text moderation",
    crop: "65% 100%",
    what: "Context-aware NLP moderation engine",
    metric: "73.97% F1 · 3.46 ms p95",
    tag: "ai",
    stack: ["Python", "scikit-learn", "TF-IDF", "Logistic Regression", "Node.js"],
    notes: [
      "Six TF-IDF / logistic-regression classifiers trained on 70,000 comments.",
      "73.97% toxicity F1 on 5,000 natural messages, plus 2,000 challenge cases.",
      "Python-trained models served fully locally from Node.js at 3.46 ms p95: no per-request API cost.",
    ],
  },
  {
    name: "20 Questions",
    crop: "95% 20%",
    what: "How good are LLMs at 20 Questions?",
    metric: "256 games · 16 model pairings",
    tag: "ai",
    stack: ["Python", "OpenRouter", "pandas", "plotting"],
    notes: [
      "Evaluation pipeline for 256 games across 16 questioner/oracle model pairings (two-person team, CSE 519).",
      "Automated audit of 3,525 oracle turns flagged 84 strict errors and 374 subjective cases.",
      "Found 61 games where hard elimination emptied the candidate set: a tracker failure mode, not a win.",
    ],
  },
];

/** "Things I play with" */
export const experiments = [
  {
    tag: "graphics",
    name: "Pastel dither tool",
    what: "Made the art on this site.",
    color: "lilac",
  },
  {
    tag: "nlp",
    name: "Semantic profanity check",
    what: "Embeddings + vector similarity.",
    color: "mint",
  },
  {
    tag: "systems",
    name: "In-memory KV store",
    what: "O(1) LRU eviction.",
    color: "peach",
  },
  {
    tag: "real-time",
    name: "Math Riot",
    what: "Multiplayer over Socket.IO.",
    color: "sky",
  },
] as const;
