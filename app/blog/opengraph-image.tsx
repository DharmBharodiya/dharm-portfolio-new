import { contentType, shareImage, size } from "@/lib/share-image";

export { contentType, size };
export const alt = "Notes by Dharm Bharodiya";

export default function Image() {
  return shareImage({ label: "notes on building & making", title: "Notes." });
}
