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
    properties: { className: ["art", styles.art], ariaHidden: "true" },
    children: [],
  });
};

const components: Components = {
  // The post title is the page's only h1
  h1: ({ children }) => <h2>{children}</h2>,
  // Focusable, so long lines can be scrolled with the keyboard
  pre: ({ children }) => <pre tabIndex={0}>{children}</pre>,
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
  // Markdown has no sizes: these only reserve space until the image loads
  img: ({ src, alt }) =>
    typeof src === "string" && src ? (
      <Image
        src={src}
        alt={alt ?? ""}
        width={1400}
        height={933}
        sizes="(max-width: 764px) 100vw, 700px"
        unoptimized={!src.startsWith("/")}
      />
    ) : null,
};

/** Renders markdown to React elements. Raw HTML in a post is never injected. */
export default function PostBody({ markdown }: { markdown: string }) {
  return (
    <div className={styles.body}>
      <Markdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[leadAndArt]}
        components={components}
      >
        {markdown}
      </Markdown>
    </div>
  );
}
