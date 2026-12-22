# Build plan

One phase at a time. Each phase: plan → build together → run it → review → commit.
Paste the prompts into Claude Code (Learning output style). Tick boxes as you go.

---

## Phase 0 — Set up (≈30 min)
**You learn:** how a Next.js project is laid out; what CLAUDE.md does.

- [ ] `npx create-next-app@latest dharm-portfolio` (TypeScript yes, App Router yes, Tailwind no, src/ no)
- [ ] Copy `CLAUDE.md` and `BUILD_PLAN.md` to the project root, `tokens.css` to `app/`,
      `design/` and `public/` from the kit into the project
- [ ] `claude` → `/output-style learning`
- [ ] Commit: "chore: scaffold project and add design kit"

> Prompt: *Read CLAUDE.md and BUILD_PLAN.md, then walk me through the folders create-next-app made and what each file does. Don't change anything.*

---

## Phase 1 — Foundation: tokens, fonts, theme (1–2 sessions)
**You learn:** layouts in the App Router, CSS variables, `next/font`, avoiding a theme flash.
**You write:** the theme logic (read/write localStorage, default to dark, set `data-theme`).

> Prompt: *Plan phase 1: import tokens.css, load the three fonts with next/font, and add a theme system that defaults to dark, remembers my choice and doesn't flash on load. Explain how the no-flash script works. Plan only.*

> Then: *Build it. Leave the theme read/write logic to me as TODO(human).*

- [ ] Light/dark works, survives a reload, no flash
- [ ] Commit: "feat: tokens, fonts and theme"

---

## Phase 2 — Layout shell (1–2 sessions)
**You learn:** shared layouts, client vs server components, `usePathname`, CSS Modules, sticky headers.
**You write:** the active-link logic in the header.

> Prompt: *Plan the header (logo with ® button, nav, clock, theme button), footer (dither art, links), and the curtain page transition, matching design/Main.dc.html. Plan only.*

- [ ] Header + footer on every page, responsive at 900/600px
- [ ] Commit: "feat: header, footer, page transition"

---

## Phase 3 — Pages with real content (3–4 sessions)
**You learn:** typing content data, mapping data to components, `next/image`, responsive grids.
**You write:** `content/site.ts`, `content/projects.ts`, `content/gallery.ts` (the data itself) and the
gallery filter logic.

Do one page per session: Home → Work → Gallery → Blog list.

> Prompt: *Let's build the Home page sections from design/Main.dc.html, using data from content/site.ts. Start with About and Education. Plan the component split first.*

- [ ] Home, Work, Gallery, Blog list render from content files
- [ ] Phone layout checked in the browser's device toolbar
- [ ] Commit after each page

---

## Phase 4 — Blog from markdown (1 session)
**You learn:** reading files at build time, frontmatter, static params, rendering markdown safely.
**You write:** the loader: read `content/blog`, parse frontmatter, skip drafts, sort by date.

> Prompt: *Plan the markdown blog: libraries (gray-matter + remark/rehype or next-mdx-remote), how /blog/[slug] gets generated statically, and where reading time comes from. Plan only.*

- [ ] Writing a new .md file and refreshing shows a new post
- [ ] Commit: "feat: markdown blog"

---

## Phase 5 — Interactions (3–4 sessions)
**You learn:** refs, effects and cleanup, requestAnimationFrame, canvas, the View Transitions API,
pointer events, reduced motion.
**You write:** the dithered edge drawing loop (Bayer threshold), the flower placement maths, gallery viewer
prev/next.

Order: loader → pixel flowers → hover previews → gallery viewer → dithered theme toggle → easter eggs.

> Prompt: *Plan the dithered theme transition: a View Transitions circle reveal from the button plus a canvas that draws a dithered pixel edge synced to the animation progress. Explain the Bayer matrix idea simply. Plan only.*

- [ ] All interactions work and turn off with reduced motion
- [ ] Commit after each interaction

---

## Phase 6 — Sprout agent (2–3 sessions)
**You learn:** embeddings, cosine similarity, API routes, streaming responses, rate limiting.
**You write:** the cosine-similarity search and top-k selection.

1. Build script: collect content (site.ts, projects, gallery captions, blog, content/sprout) → split into
   chunks → embed → save `sprout-index.json`.
2. `app/api/sprout/route.ts`: embed the question → find the top 5 chunks → ask the model to answer only
   from them → stream the reply.
3. Rate limit per IP (Upstash Ratelimit). API keys only in env vars, never in the client.

> Prompt: *Plan Sprout end to end: chunking, which embedding model, index format, the API route and the system prompt that keeps answers grounded. Plan only.*

- [ ] Sprout answers from real content and says when it doesn't know
- [ ] Commit: "feat: Sprout agent"

---

## Phase 7 — Ship (1–2 sessions)
**You learn:** metadata and OG images, Lighthouse, deploying on Vercel, custom domains.

- [ ] Contact form via Resend or Formspree (with a honeypot field for spam)
- [ ] `metadata` + OG image per page, sitemap, robots
- [ ] Lighthouse: aim for 90+ everywhere, fix what it flags
- [ ] Deploy to Vercel, then point dharmbharodiya.me at it
- [ ] Commit: "chore: launch"

---

## After every session
Add 1–2 lines to `LEARNINGS.md`: what you learned, what confused you.
