import type { Metadata } from "next";
import Curtain from "@/components/Curtain";
import PageIntro from "@/components/PageIntro";

export const metadata: Metadata = { title: "blog" };

export default function Blog() {
  return (
    <>
      <main>
        <PageIntro
          labels={["[04] blog", "notes on building & making", "est. 2026"]}
          title={<>Notes<em>.</em></>}
        />
      </main>
      <Curtain label="Blog" />
    </>
  );
}
