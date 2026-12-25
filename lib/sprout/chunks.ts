import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { gallery } from "../../content/gallery";
import { experiments, projects } from "../../content/projects";
import { education, experience, focusAreas, site, skills, socials } from "../../content/site";
import { getPost, getPosts } from "../posts";

/** One piece of knowledge, small enough to be about one thing. */
export type Chunk = { id: string; text: string };

const NOTES_DIR = path.join(process.cwd(), "content/sprout");
const MAX_LENGTH = 1200;

/**
 * Splits markdown at its headings, and long sections between paragraphs.
 * Every piece starts with the title, so it makes sense without the rest.
 */
function splitMarkdown(id: string, title: string, markdown: string): Chunk[] {
  const pieces: string[] = [];
  for (const section of markdown.trim().split(/^(?=#{1,3} )/m)) {
    let piece = "";
    for (const paragraph of section.trim().split(/\n{2,}/)) {
      if (piece && piece.length + paragraph.length > MAX_LENGTH) {
        pieces.push(piece);
        piece = "";
      }
      piece += (piece && "\n\n") + paragraph;
    }
    if (piece) pieces.push(piece);
  }
  return pieces.map((text, i) => ({ id: `${id}-${i}`, text: `${title}\n${text}` }));
}

function siteChunks(): Chunk[] {
  // These notes go to Google, so the email address stays out of them
  const profiles = socials.filter(({ href }) => !href.startsWith("mailto:"));
  return [
    {
      id: "about",
      text: `About ${site.name}: software engineer (full-stack and applied AI) and visual artist. In Dharm's words: "${site.about}" Art motto: "${site.motto}". ${site.stats.map((stat) => `${stat.value} ${stat.label}`).join("; ")}.`,
    },
    {
      id: "availability",
      text: `Availability and hiring: ${site.availability} The contact section at the bottom of the Home page reaches Dharm directly.`,
    },
    {
      id: "contact",
      text: `How to contact or follow Dharm: the contact section at the bottom of the Home page has a form and Dharm's email address. ${profiles.map((social) => `${social.name}: ${social.handle} (${social.href})`).join("; ")}.`,
    },
    {
      id: "focus",
      text: `What Dharm works on and is interested in: ${focusAreas.join(", ")}.`,
    },
    {
      id: "experience",
      text: `Dharm's work experience, jobs and internships:\n${experience.map((job) => `- ${job.org}: ${job.role} (${job.when})`).join("\n")}`,
    },
    ...education.map((place, i) => ({
      id: `education-${i}`,
      text: `Dharm's education: ${place.degree} at ${place.school}, ${place.place} (${place.when}). Note: ${place.note}. Courses: ${place.courses.join(", ")}.`,
    })),
    {
      id: "skills",
      text: `Dharm's skills and tech stack:\n${skills.map((group) => `- ${group.name}: ${group.items.join(", ")}`).join("\n")}`,
    },
  ];
}

function projectChunks(): Chunk[] {
  return [
    {
      id: "projects",
      text: `Dharm's selected projects (details on the Work page):\n${projects.map((project) => `- ${project.name}: ${project.what} (${project.metric})`).join("\n")}`,
    },
    ...projects.map((project) => ({
      id: `project-${project.name.toLowerCase().replaceAll(" ", "-")}`,
      text: `Project ${project.name}: ${project.what}. ${project.metric}.\n${project.notes.map((note) => `- ${note}`).join("\n")}\nBuilt with: ${project.stack.join(", ")}.${project.link ? ` ${project.link.label}: ${project.link.href}` : ""}`,
    })),
    {
      id: "experiments",
      text: `Small experiments Dharm plays with:\n${experiments.map((toy) => `- ${toy.name} (${toy.tag}): ${toy.what}`).join("\n")}`,
    },
  ];
}

function galleryChunks(): Chunk[] {
  return [
    {
      id: "gallery",
      text: `The Gallery page shows Dharm's artworks, photographs and design:\n${gallery.map((art) => `- ${art.title} (${art.category}, ${art.medium})`).join("\n")}`,
    },
    ...gallery.map((art) => ({
      id: `art-${art.id}`,
      text: `"${art.title}", ${art.category} by Dharm (${art.medium}). It shows: ${art.alt}.`,
    })),
  ];
}

function blogChunks(): Chunk[] {
  const posts = getPosts();
  return [
    {
      id: "blog",
      text: `Dharm's blog posts, latest first (on the Blog page):\n${posts.map((post) => `- "${post.title}" (${post.date}, ${post.minutes} min read${post.tags.map((tag) => `, #${tag}`).join("")}): ${post.summary}`).join("\n")}`,
    },
    ...posts.flatMap((post) =>
      splitMarkdown(
        `post-${post.slug}`,
        `Blog post "${post.title}" (${post.date})`,
        getPost(post.slug)!.content,
      ),
    ),
  ];
}

/** content/sprout/*.md: anything Sprout should know that no page shows. */
function noteChunks(): Chunk[] {
  return fs
    .readdirSync(NOTES_DIR)
    .filter((file) => file.endsWith(".md"))
    .sort()
    .flatMap((file) => {
      const { content } = matter(
        fs.readFileSync(path.join(NOTES_DIR, file), "utf8"),
      );
      const name = file.replace(/\.md$/, "");
      return splitMarkdown(`note-${name}`, "From Dharm's notes", content);
    });
}

/** Everything Sprout knows. It all comes from content/. */
export function getChunks(): Chunk[] {
  return [
    ...siteChunks(),
    ...projectChunks(),
    ...galleryChunks(),
    ...blogChunks(),
    ...noteChunks(),
  ];
}
