import { contentType, shareImage, size } from "@/lib/share-image";

export { contentType, size };
export const alt = "Work by Dharm Bharodiya";

export default function Image() {
  return shareImage({ label: "systems · applied AI · product", title: "Work." });
}
