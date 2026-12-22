import type { Metadata } from "next";
import Curtain from "@/components/Curtain";
import PageIntro from "@/components/PageIntro";

export const metadata: Metadata = { title: "gallery" };

export default function Gallery() {
  return (
    <>
      <main>
        <PageIntro
          labels={["[03] gallery", "artworks · photographs · design", "2021 — now"]}
          title={<>Gallery<em>.</em></>}
        />
      </main>
      <Curtain label="Gallery" />
    </>
  );
}
