import type { Metadata } from "next";
import Curtain from "@/components/Curtain";
import PageIntro from "@/components/PageIntro";

export const metadata: Metadata = { title: "work" };

export default function Work() {
  return (
    <>
      <main>
        <PageIntro
          labels={["[02] work", "systems · applied AI · product", "2025 — now"]}
          title={"Work"}
        />
      </main>
      <Curtain label="Work" />
    </>
  );
}
