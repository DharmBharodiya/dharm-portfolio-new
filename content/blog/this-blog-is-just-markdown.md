---
title: "This blog is just markdown"
date: "2026-12-15"
summary: "How a .md file in the repo becomes a post on this site."
tags: [meta, nextjs]
draft: false
---

I wanted writing here to be as easy as writing a note, so every post on this site is a single markdown file in the repo.

## The idea

Posts live in `content/blog/`. Each file starts with a small block of frontmatter for the title, date, summary and tags, then the post is plain markdown.

## What happens on push

At build time the site reads every file in that folder, parses the frontmatter, skips anything marked `draft: true`, sorts by date and generates a static page for each post. Pushing to GitHub triggers a Vercel rebuild, so publishing is just `git push`.

> No CMS, no database: the repo is the source of truth.
