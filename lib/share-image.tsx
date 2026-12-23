import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The dark theme's tokens: CSS variables don't reach generated images */
const BG = "#14131A";
const FG = "#F1EEF6";
const MUTE = "#9C98A8";

// Whole paths, so the build can see which files to ship. Read once, up front,
// so the images can be made during the build.
const files = Promise.all([
  readFile(join(process.cwd(), "assets/fonts/InterTight-Medium.ttf")),
  readFile(join(process.cwd(), "assets/fonts/InstrumentSerif-Italic.ttf")),
  readFile(join(process.cwd(), "assets/fonts/GeistMono-Regular.ttf")),
  readFile(join(process.cwd(), "public/art/pastel-night.png")),
]);

/** The picture people see when a page is shared. The accent ends the title. */
export async function shareImage({
  label,
  title,
  accent = "",
}: {
  label: string;
  title: string;
  accent?: string;
}) {
  const [sans, serif, mono, art] = await files;
  const long = title.length + accent.length > 40;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: BG,
          color: FG,
          fontFamily: "Inter Tight",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "44px 60px 0",
          }}
        >
          <span style={{ fontSize: 40, letterSpacing: "-0.045em" }}>dharm®</span>
          <span style={{ fontFamily: "Geist Mono", fontSize: 22, color: MUTE }}>
            {label}
          </span>
        </div>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexWrap: "wrap",
            alignContent: "center",
            alignItems: "baseline",
            columnGap: long ? 17 : 24,
            padding: "0 60px",
            fontSize: long ? 76 : 108,
            lineHeight: 1.05,
            letterSpacing: "-0.045em",
          }}
        >
          {title.split(" ").map((word, i) => (
            <span key={i}>{word}</span>
          ))}
          {accent && accent.split(" ").map((word, i) => (
            <span
              key={`accent-${i}`}
              style={{ fontFamily: "Instrument Serif", fontStyle: "italic" }}
            >
              {word}
            </span>
          ))}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- not a web page */}
        <img
          alt=""
          src={`data:image/png;base64,${art.toString("base64")}`}
          width={1200}
          height={190}
          style={{ objectFit: "cover" }}
        />
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter Tight", data: sans, weight: 500, style: "normal" },
        { name: "Instrument Serif", data: serif, weight: 400, style: "italic" },
        { name: "Geist Mono", data: mono, weight: 400, style: "normal" },
      ],
    },
  );
}
