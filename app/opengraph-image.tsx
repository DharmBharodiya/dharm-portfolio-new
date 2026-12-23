import { contentType, shareImage, size } from "@/lib/share-image";

export { contentType, size };
export const alt = "dharm®: full-stack and applied-AI software, and art";

export default function Image() {
  return shareImage({ label: "engineering × art", title: "Dharm builds software that holds up, then makes", accent: "colors speak louder." });
}
