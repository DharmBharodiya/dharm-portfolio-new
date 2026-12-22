# dharm® — portfolio site

Personal portfolio for Dharm Bharodiya: software engineer (full-stack + applied AI) and visual artist
(painting, illustration, photography, design). Minimal, pastel, dark-first, playful micro-interactions.

## How to work with me

- Build features completely. No TODO(human), no stopping for routine decisions.
- Match design/\*.dc.html closely: spacing, copy, colours, interactions.
- After each phase run `npm run build` and fix every error before telling me it's done.
- Summarise what you built in a few bullets and suggest a commit message. Never run destructive git commands.

## Stack

- Next.js (App Router) + TypeScript, deployed on Vercel
- Plain CSS with CSS variables (`app/tokens.css`), CSS Modules per component. No Tailwind.
- Fonts via `next/font/google`: Inter Tight (UI/body), Instrument Serif (italic accents), Geist Mono (labels)
- Images via `next/image`; artwork lives in `public/gallery`, dither art in `public/art`
- Framer Motion only where CSS can't do it (loader counter, cursor-following previews)

## Commands

- `npm run dev` start locally (http://localhost:3000)
- `npm run build` production build. Must pass before every commit
- `npm run lint` lint

## Structure

```
app/
  layout.tsx            fonts, theme provider, header, footer, dither canvas
  page.tsx              Home
  work/page.tsx
  gallery/page.tsx
  blog/page.tsx
  blog/[slug]/page.tsx
  api/sprout/route.ts   (phase 5)
  tokens.css            design tokens (light + dark)
components/             Header, ThemeToggle, DitherCanvas, Loader, PixelGarden, Sprout, ...
content/
  blog/*.md             one file per post (frontmatter: title, date, summary, tags, draft)
  gallery.ts            artwork metadata (title, category, medium, src, width, height, alt)
  projects.ts           Work rows (name, what, metric, stack, notes, links, tag)
  site.ts               bio, education, experience, skills, socials
  sprout/*.md           extra notes for Sprout's knowledge
design/                 reference files from the design canvas (*.dc.html). READ-ONLY, for exact
                        spacing, copy and styles. Don't import them.
public/art, public/gallery
```

## Design rules

- Tokens in `app/tokens.css`. Never hard-code colors; use `var(--...)`.
- Dark mode is the default. Theme is stored in localStorage and set on `<html data-theme>` before paint
  (no flash). Respect `prefers-reduced-motion`: turn off the loader, dither edge, marquee and flower animation.
- Type: big headlines in Inter Tight 500 with tight tracking (-0.045em); italic accents in Instrument Serif;
  small labels in Geist Mono 11px. Section labels look like `[02] about`.
- Pastels only for accents: peach, lilac, mint, sky, butter, pink. Text on pastel is always `--ink-on-pastel`.
- Every page: sticky blurred header, curtain page transition, dithered footer art, responsive at 1100/900/600px.
- Accessibility: real buttons and links, alt text on every image, visible focus, 44px touch targets,
  4.5:1 contrast.

## Pages & features (see design/\*.dc.html)

- Home: loader (000→100 counter), hero headline with dither pills, buzzword marquee, pixel-flower garden
  (tap to grow), About, Education (cards with coursework), Toolbox (skills with pixel symbols),
  Selected work (hover preview follows cursor), Gallery teaser, Notes (latest posts), Contact (form + socials),
  footer garden. Floating "Ask Sprout" agent.
- Work: filter tabs, expandable rows with notes + links, hover preview, "things I play with".
- Gallery: All / Artworks / Photographs / Design filters (sticky), masonry columns sized by each image,
  hover caption, click to open a full-screen viewer with prev/next.
- Blog: search + tag filters, cards; post page with reading progress bar and "leave a flower".
- Theme toggle: View Transitions circle reveal from the button + dithered pixel edge on a canvas.
- Easter eggs: 😘 follows cursor in Contact; clicking ® five times grows 15 flowers + toast; Sprout jokes;
  rainbow footer text on hover; console greeting.

## Content rules (must follow)

- Facts come only from `content/`. Never invent metrics, dates, users or employers.
- Never name the product Dharm worked on at OptimumBrew. Say "a SaaS design platform".
- Don't add CodeSync or Mantle to the site.
- Views stat is "30M+"; followers "6.7K+ across 2 channels".
- Instagram: @456dharm (main), @dharm_bharodiya (art).
