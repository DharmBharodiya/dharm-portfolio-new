/** What Sprout knows about the page a visitor is on. Used by the chat and the server. */
type SitePage = {
  /** How the instructions name it */
  name: string;
  /** Whether a note is about something shown on this page */
  shows: (noteId: string) => boolean;
  suggestions: string[];
};

const startsWith =
  (...starts: string[]) =>
  (id: string) =>
    starts.some((start) => id.startsWith(start));

const HOME: SitePage = {
  name: "the Home page",
  shows: startsWith(
    "about",
    "availability",
    "contact",
    "focus",
    "experience",
    "education-",
    "skills",
  ),
  suggestions: [
    "Open to internships?",
    "Tell me about Nextin",
    "AI work?",
    "Does he paint?",
    "Latest blog post?",
  ],
};

const PAGES: Record<string, SitePage> = {
  "/": HOME,
  "/work": {
    name: "the Work page",
    shows: startsWith("project", "experiments"),
    suggestions: [
      "What's on this page?",
      "How does Nextin avoid overselling?",
      "Which projects use AI?",
      "What did 20 Questions find?",
    ],
  },
  "/gallery": {
    name: "the Gallery page",
    shows: startsWith("gallery", "art-"),
    suggestions: [
      "What's on this page?",
      "Which ones are photographs?",
      "Tell me about Fishbowl",
      "What does he draw with?",
    ],
  },
  "/blog": {
    name: "the Blog page",
    shows: startsWith("blog"),
    suggestions: ["What does he write about?", "Latest blog post?", "How does this blog work?"],
  },
};

/** The page at this address, or null for one Sprout has no notes on. */
export function pageAt(pathname: string): SitePage | null {
  if (Object.hasOwn(PAGES, pathname)) return PAGES[pathname];
  const slug = pathname.match(/^\/blog\/([a-z0-9-]+)$/)?.[1];
  if (!slug) return null;
  // Notes are numbered: "post-my-slug-0". Digits only, so "my-slug-two" stays out.
  const start = `post-${slug}-`;
  return {
    name: "a blog post, whose text is in the notes that start with its title",
    shows: (id) => id.startsWith(start) && /^\d+$/.test(id.slice(start.length)),
    suggestions: ["Sum up this post", "What's the main idea?", "What else has he written?"],
  };
}

export const suggestionsFor = (pathname: string) =>
  (pageAt(pathname) ?? HOME).suggestions;
