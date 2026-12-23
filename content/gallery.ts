export type Category = "artwork" | "photograph" | "design";

export type Artwork = {
  id: string;
  title: string;
  category: Category;
  medium: string;
  src: string;
  /** Real pixel size of the file, so the page can reserve space for it */
  width: number;
  height: number;
  alt: string;
};

export const gallery: Artwork[] = [
  {
    id: "fairy",
    title: "The making of a fairy",
    category: "artwork",
    medium: "digital painting",
    src: "/gallery/fairy.jpg",
    width: 1120,
    height: 1400,
    alt: "A winged figure glowing in a dark green forest, digital painting",
  },
  {
    id: "camels",
    title: "Camels",
    category: "photograph",
    medium: "black & white",
    src: "/gallery/camels.jpg",
    width: 1280,
    height: 719,
    alt: "Two decorated camels on a beach with two men resting between them, black and white photograph",
  },
  {
    id: "daman-stories",
    title: "Stories, Daman",
    category: "photograph",
    medium: "photo story · @456dharm",
    src: "/gallery/daman-stories.jpg",
    width: 788,
    height: 1400,
    alt: "Five stacked frames of a beach at sunset, footsteps in the surf and rain on glass",
  },
  {
    id: "bday",
    title: "Birthday stars",
    category: "artwork",
    medium: "digital illustration",
    src: "/gallery/bday.jpg",
    width: 1280,
    height: 1280,
    alt: "A child in a cape on a ladder hanging glowing stars on clouds above a bed",
  },
  {
    id: "train-feet",
    title: "Train feet",
    category: "photograph",
    medium: "street · black & white",
    src: "/gallery/train-feet.jpg",
    width: 1120,
    height: 1400,
    alt: "Bare feet resting in a train window while a man in white walks past, black and white photograph",
  },
  {
    id: "letter-o",
    title: "O.",
    category: "design",
    medium: "alphabet series",
    src: "/gallery/letter-o.jpg",
    width: 570,
    height: 567,
    alt: "Letter O poster: half orange, half cookie with an onion slice and an ostrich, on teal",
  },
  {
    id: "zoo-story",
    title: "How my camera saw the zoo",
    category: "design",
    medium: "photo story design",
    src: "/gallery/zoo-story.jpg",
    width: 788,
    height: 1400,
    alt: "Layered zoo photos of a giraffe, ostrich, black swan and lioness with bold type",
  },
  {
    id: "eye-sketch",
    title: "It's in the eyes",
    category: "artwork",
    medium: "ballpoint sketch",
    src: "/gallery/eye-sketch.jpg",
    width: 960,
    height: 1280,
    alt: "Blue ballpoint sketch of an eye and eyebrow with handwritten notes in a notebook",
  },
  {
    id: "fishbowl",
    title: "Fishbowl",
    category: "artwork",
    medium: "digital portrait painting",
    src: "/gallery/fishbowl.jpg",
    width: 1120,
    height: 1400,
    alt: "Portrait of a woman inside a glass fishbowl with goldfish, plants and flowers",
  },
];
