import type { Root } from "hast";
import Image from "next/image";
import Link from "next/link";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import styles from "./PostBody.module.css";

/** Makes an opening paragraph the lead, with a strip of dither art below it. */
const leadAndArt = () => (tree: Root) => {
  const first = tree.children.findIndex((node) => node.type === "element");
  const node = tree.children[first];
  const hasLead = node?.type === "element" && node.tagName === "p";
  if (hasLead) node.properties.className = [styles.lead];
  tree.children.splice(hasLead ? first + 1 : 0, 0, {
    type: "element",
    tagName: "div",
    properties: { className: ["art", styles.art], ariaHidden: "true", dataSnow: "" },
    children: [],
  });
};

/** Photos from /write carry their size in the name: "sunset-1600x1200.jpg" */
function sizeOf(src: string) {
  const [, width, height] = /-(\d+)x(\d+)\.\w+$/.exec(src) ?? [];
  return width && height
    ? { width: Number(width), height: Number(height) }
    : { width: 1400, height: 933 };
}

const components: Components = {
  // The post title is the page's only h1
  h1: ({ children }) => <h2>{children}</h2>,
  // Focusable, so long lines can be scrolled with the keyboard
  pre: ({ children }) => <pre tabIndex={0} data-snow>{children}</pre>,
  table: ({ children }) => (
    <div className={styles.table} tabIndex={0}>
      <table>{children}</table>
    </div>
  ),
  a: ({ href = "", children, node, ...rest }) => {
    void node;
    return href.startsWith("/") ? (
      <Link href={href}>{children}</Link>
    ) : (
      <a href={href} {...rest}>
        {children}
      </a>
    );
  },
  img: ({ src, alt }) => <PostImage src={src} alt={alt} />,
};

type ImageProps = { src?: unknown; alt?: string; from?: string };

/** The size only reserves space until the image loads. */
function PostImage({ src, alt, from }: ImageProps) {
  if (typeof src !== "string" || !src) return null;
  return (
    <Image
      src={from ?? src}
      alt={alt ?? ""}
      {...sizeOf(src)}
      sizes="(max-width: 764px) 100vw, 700px"
      unoptimized={from !== undefined || !src.startsWith("/")}
    />
  );
}

type Props = {
  markdown: string;
  /** Where to load an image from instead, for photos that aren't live yet */
  imageFrom?: (src: string) => string | undefined;
};

/** Renders markdown to React elements. Raw HTML in a post is never injected. */
export default function PostBody({ markdown, imageFrom }: Props) {
  return (
    <div className={styles.body}>
      <Markdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[leadAndArt]}
        components={
          imageFrom
            ? {
                ...components,
                img: ({ src, alt }) => (
                  <PostImage src={src} alt={alt} from={imageFrom(String(src))} />
                ),
              }
            : components
        }
      >
        {markdown}
      </Markdown>
    </div>
  );
}
