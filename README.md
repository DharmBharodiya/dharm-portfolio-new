# dharm®

Dharm Bharodiya's portfolio: Next.js (App Router), TypeScript and plain CSS.

## Run it

```bash
npm install
cp .env.example .env.local   # then fill in the keys
npm run sprout               # teaches Sprout the site's content
npm run dev                  # http://localhost:3000
```

The site runs without keys: Sprout rests, and the contact form offers the visitor's email app.

## Change the content

Everything comes from `content/`: `site.ts`, `projects.ts`, `gallery.ts`, `blog/*.md`, and `sprout/*.md` for extra things Sprout should know. Run `npm run sprout` after a change (`npm run build` does it too).

## Write from a phone

Sign in at `/write/sign-in` (nothing links to it; everyone but Dharm gets a 404 from `/write`). Publishing commits `content/blog/<slug>.md` to `main`, and Vercel rebuilds the site. Photo commits skip the build (`vercel.json`), because the post's commit follows.

The OAuth app's callback URL is `https://<site>/api/auth/callback/github`. Add the new one when the domain changes.

## Deploy on Vercel

1. Import the GitHub repo at https://vercel.com/new. The default settings work.
2. Add these environment variables:

   | Variable | For |
   | --- | --- |
   | `GEMINI_API_KEY` | Sprout |
   | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Rate limits. Sprout and the contact form stay off without them |
   | `RESEND_API_KEY` | Contact form |
   | `AUTH_SECRET`, `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` | Signing in to `/write` |
   | `GITHUB_TOKEN` | Publishing from `/write` |
   | `CONTACT_FROM` | Optional: a sender on a domain verified in Resend |
   | `SITE_URL` | Optional: the site's address, e.g. `https://www.example.com` |

3. Add the domain under Settings → Domains, then redeploy so share images and the sitemap use it.
