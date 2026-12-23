import { contentType, shareImage, size } from "@/lib/share-image";

export { contentType, size };
export const alt = "Gallery by Dharm Bharodiya";

export default function Image() {
  return shareImage({ label: "artworks · photographs · design", title: "Gallery." });
}
