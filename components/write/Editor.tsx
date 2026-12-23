"use client";

import dynamic from "next/dynamic";
import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from "react";
import FilterTabs from "@/components/FilterTabs";
import { shrinkPhoto } from "@/lib/photo";
import { slugify } from "@/lib/slug";
import styles from "./Editor.module.css";

const PostBody = dynamic(() => import("@/components/blog/PostBody"));

type Fields = {
  title: string;
  summary: string;
  /** As typed: "art, nextjs" */
  tags: string;
  content: string;
  draft: boolean;
  /** Set once files exist under it. Until then it follows the title. */
  slug?: string;
  /** The version in the repo this started from; none for a new post */
  sha?: string;
};

type Status =
  | { step: "idle" | "saving" }
  | { step: "saved"; slug: string; draft: boolean }
  | { step: "failed"; error: string };

const EMPTY: Fields = { title: "", summary: "", tags: "", content: "", draft: false };
const ALT = "describe this photo";
const SIGNED_OUT =
  "You're signed out. Your text is kept on this device: sign in again, then come back.";
const OFFLINE = "That didn't go through. Your text is kept on this device.";

const keyFor = (slug?: string) => `write:${slug ?? "new"}`;

function readKept(key: string): Fields | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

/** Phones drop background tabs, so unpublished text is kept on the device. */
function keep(key: string, fields: Fields | null) {
  try {
    if (fields) localStorage.setItem(key, JSON.stringify(fields));
    else localStorage.removeItem(key);
  } catch {
    // Private mode or full: publishing still works
  }
}

async function errorFrom(response: Response) {
  if (response.status === 404) return SIGNED_OUT;
  const body = await response.json().catch(() => null);
  return body?.error ?? OFFLINE;
}

export default function Editor({ post }: { post?: Fields }) {
  const [kept] = useState(() => readKept(keyFor(post?.slug)));
  const [fields, setFields] = useState<Fields>(kept ?? post ?? EMPTY);
  const [restored, setRestored] = useState(kept !== null);
  const [view, setView] = useState<"write" | "preview">("write");
  const [status, setStatus] = useState<Status>({ step: "idle" });
  const [uploads, setUploads] = useState(0);
  /** Photos added just now, by path: the site doesn't have them yet */
  const [fresh, setFresh] = useState<Record<string, string>>({});
  const text = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const uploadId = useRef(0);
  const dirty = useRef(false);

  const slug = fields.slug ?? slugify(fields.title);
  // A new post becomes an existing one when it is first saved
  const storageKey = keyFor(fields.sha && slug);
  const busy = status.step === "saving" || uploads > 0;

  useEffect(() => {
    if (dirty.current) keep(storageKey, fields);
  }, [fields, storageKey]);

  function change(next: Partial<Fields> | ((prev: Fields) => Partial<Fields>)) {
    dirty.current = true;
    setFields((prev) => ({
      ...prev,
      ...(typeof next === "function" ? next(prev) : next),
    }));
    setStatus((prev) => (prev.step === "saving" ? prev : { step: "idle" }));
  }

  function startOver() {
    dirty.current = false;
    keep(storageKey, null);
    setFields(post ?? EMPTY);
    setRestored(false);
  }

  async function addPhotos(event: ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])];
    event.target.value = "";
    if (files.length === 0) return;
    if (!slug) {
      setStatus({ step: "failed", error: "Give the post a title first: photos are filed under it." });
      return;
    }

    // Hold each photo's place at the cursor, so typing can go on meanwhile
    const jobs = files.map((file) => ({
      file,
      mark: `![adding photo ${++uploadId.current}…]()`,
    }));
    const start = text.current?.selectionStart ?? fields.content.length;
    const end = text.current?.selectionEnd ?? start;
    change((prev) => {
      const before = prev.content.slice(0, start).replace(/\n*$/, "");
      const after = prev.content.slice(end).replace(/^\n*/, "");
      const lines = jobs.map(({ mark }) => mark).join("\n\n");
      return {
        slug,
        content: `${before}${before && "\n\n"}${lines}\n\n${after}`,
      };
    });
    setUploads((n) => n + jobs.length);

    // One at a time: GitHub refuses commits that overlap
    for (const { file, mark } of jobs) {
      let line = "";
      let error = "";
      try {
        const photo = await shrinkPhoto(file).catch(() => null);
        if (photo) {
          const query = new URLSearchParams({
            slug,
            name: file.name,
            width: String(photo.width),
            height: String(photo.height),
          });
          const response = await fetch(`/api/write/images?${query}`, {
            method: "POST",
            headers: { "Content-Type": "image/jpeg" },
            body: photo.blob,
          });
          if (response.ok) {
            const { path } = await response.json();
            const local = URL.createObjectURL(photo.blob);
            setFresh((prev) => ({ ...prev, [path]: local }));
            line = `![${ALT}](${path})`;
          } else {
            error = await errorFrom(response);
          }
        } else {
          error = `This browser can't open ${file.name}. Try it as a JPEG.`;
        }
      } catch {
        error = OFFLINE;
      }
      change((prev) => ({
        content: prev.content.replace(line ? mark : `${mark}\n\n`, () => line),
      }));
      if (error) setStatus({ step: "failed", error });
      setUploads((n) => n - 1);
    }
  }

  async function publish(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!slug) {
      setStatus({ step: "failed", error: "The title needs some letters or numbers." });
      return;
    }
    const undescribed = fields.content.indexOf(`![${ALT}]`);
    if (!fields.draft && undescribed !== -1) {
      setView("write");
      setStatus({
        step: "failed",
        error: `Replace “${ALT}” with a few words, for people who can't see it.`,
      });
      // After the text box is back on screen
      requestAnimationFrame(() => {
        text.current?.focus();
        text.current?.setSelectionRange(undescribed + 2, undescribed + 2 + ALT.length);
      });
      return;
    }

    setStatus({ step: "saving" });
    try {
      const response = await fetch("/api/write/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...fields,
          slug,
          tags: fields.tags.split(",").map((tag) => tag.trim().replace(/^#/, "")),
        }),
      });
      if (!response.ok) {
        setStatus({ step: "failed", error: await errorFrom(response) });
        return;
      }
      const { sha } = await response.json();
      dirty.current = false;
      keep(storageKey, null);
      setFields((prev) => ({ ...prev, slug, sha }));
      setRestored(false);
      setStatus({ step: "saved", slug, draft: fields.draft });
      // Reloading should open this post, not an empty one
      window.history.replaceState(null, "", `/write/edit/${slug}`);
    } catch {
      setStatus({ step: "failed", error: OFFLINE });
    }
  }

  const action = fields.draft ? "Save draft" : fields.sha ? "Publish changes" : "Publish";

  return (
    <main className={styles.main}>
      <div className={`label ${styles.top}`}>
        {/* A plain link: a full load always shows the latest list */}
        <a href="/write" className={styles.back}>
          <span className="u">← all posts</span>
        </a>
        <span className={styles.address}>{slug && `/blog/${slug}`}</span>
      </div>

      {restored && (
        <p className={styles.restored}>
          Picked up where you left off.{" "}
          <button type="button" onClick={startOver} disabled={busy}>
            Discard those changes
          </button>
        </p>
      )}

      <form onSubmit={publish} className={styles.form}>
        {/* Nothing may change while it's being saved, or it would look saved */}
        <fieldset disabled={status.step === "saving"} className={styles.fields}>
          <label>
            Title
            <input
              className={styles.title}
              value={fields.title}
              onChange={(event) => change({ title: event.target.value })}
              maxLength={150}
              required
            />
          </label>
          <label>
            Summary
            <textarea
              rows={2}
              value={fields.summary}
              onChange={(event) => change({ summary: event.target.value })}
              maxLength={300}
            />
          </label>
          <label>
            Tags, with commas between
            <input
              value={fields.tags}
              onChange={(event) => change({ tags: event.target.value })}
              autoCapitalize="none"
              placeholder="art, nextjs"
            />
          </label>

          <div className={styles.tools}>
            <FilterTabs
              label="Editor view"
              options={[
                { key: "write", label: "Write" },
                { key: "preview", label: "Preview" },
              ]}
              value={view}
              onChange={setView}
            />
            <button
              type="button"
              className={styles.photo}
              hidden={view === "preview"}
              onClick={() => picker.current?.click()}
              disabled={uploads > 0}
            >
              {uploads > 0 ? "Adding…" : "Add photos"}
            </button>
            <input
              ref={picker}
              type="file"
              accept="image/*"
              multiple
              hidden
              aria-label="Photos"
              onChange={addPhotos}
            />
          </div>

          {/* Hidden, not removed, so the cursor stays where it was */}
          <textarea
            ref={text}
            className={styles.content}
            hidden={view === "preview"}
            aria-label="Post, in markdown"
            placeholder="Write in markdown…"
            value={fields.content}
            onChange={(event) => change({ content: event.target.value })}
          />
          {view === "preview" && (
            <article className={styles.preview}>
              <h1>{fields.title || "Untitled"}</h1>
              <PostBody
                markdown={fields.content}
                imageFrom={(src) =>
                  fresh[src] ??
                  (src.startsWith("/blog/")
                    ? `/api/write/images?path=${encodeURIComponent(src)}`
                    : undefined)
                }
              />
            </article>
          )}
        </fieldset>

        <div className={styles.bar}>
          <div role="status" className={styles.status}>
            {status.step === "failed" && status.error}
            {status.step === "saved" &&
              (status.draft ? (
                "Draft saved ✿ It isn't on the site."
              ) : (
                <>
                  Live in about a minute ✿{" "}
                  <a href={`/blog/${status.slug}`} target="_blank">
                    See the post ↗
                  </a>
                </>
              ))}
          </div>
          <label className={styles.draft}>
            <input
              type="checkbox"
              role="switch"
              checked={fields.draft}
              disabled={status.step === "saving"}
              onChange={(event) => change({ draft: event.target.checked })}
            />
            Draft
          </label>
          <button type="submit" className={styles.publish} aria-disabled={busy}>
            {status.step === "saving" ? "Saving…" : action}
          </button>
        </div>
      </form>
    </main>
  );
}
