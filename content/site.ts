export const site = {
  name: "Dharm Bharodiya",
  email: "dharmbharodiya@gmail.com",
  motto: "making colors speak louder than words",
  stats: [
    { value: "30M+", label: "views" },
    { value: "6.7K+", label: "followers, 2 channels" },
  ],
  about:
    "Queues that never oversell, idempotent APIs, LLM evaluation pipelines, models that run locally in milliseconds. On the other side of the desk I paint, draw and shoot photos and video: 30M+ views since 2021, and the reason I care so much about how things look.",
  availability:
    "Open to summer 2027 software engineering internships, collaborations, and the occasional commission.",
};

/** The scrolling row under the hero */
export const focusAreas = [
  "applied AI",
  "LLM evaluation",
  "high-concurrency systems",
  "full-stack product",
  "NLP",
  "idempotent APIs",
  "design engineering",
  "TypeScript",
  "painting",
  "photography",
  "short-form video",
  "Gemini API",
  "ACID transactions",
  "creative coding",
  "load testing",
  "digital illustration",
];

export const experience = [
  {
    org: "OptimumBrew Technology",
    role: "Software Engineer Intern · SaaS design platform",
    when: "jan — apr 2026",
  },
  {
    org: "TatvaSoft",
    role: "Software Engineering Intern",
    when: "jun 2025",
  },
  {
    org: "Stony Brook University",
    role: "Graduate TA & creative communications (DI3)",
    when: "2026 — now",
  },
  {
    org: "Boom Socials",
    role: "Photographer, content creator & cinematographer",
    when: "jan — jun 2025",
  },
  { org: "Spectrum Tech Fest", role: "Creative lead", when: "2024" },
  { org: "rough.co.in", role: "Visual designer", when: "feb — aug 2023" },
];

export const education = [
  {
    school: "Stony Brook University",
    degree: "M.S. Computer Science",
    place: "stony brook, ny",
    when: "2026 — 2028",
    color: "lilac",
    note: "state university of new york",
    courses: [
      "CSE 509 · System Security",
      "CSE 519 · Data Science",
      "Database Systems",
      "Machine Learning",
    ],
  },
  {
    school: "A. D. Patel Institute of Technology",
    degree: "B.Tech Information Technology · CGPA 9.68 / 10",
    place: "CVM University, Anand",
    when: "2022 — 2026",
    color: "mint",
    note: "certification: Cloud Computing, NPTEL (IIT Kharagpur)",
    courses: [
      "Operating Systems",
      "Data Structures",
      "Analysis of Algorithms",
      "DBMS",
      "Software Engineering",
      "Artificial Intelligence",
      "Machine Learning",
      "Computer Networks",
      "Information & Network Security",
      "UI/UX Design",
      "Cloud Computing",
    ],
  },
] as const;

export const skills = [
  {
    name: "Languages",
    icon: "languages",
    color: "peach",
    items: ["TypeScript", "JavaScript", "Python", "Java", "SQL", "HTML/CSS"],
  },
  {
    name: "Frontend",
    icon: "frontend",
    color: "lilac",
    items: [
      "React",
      "Next.js",
      "Angular",
      "Vite",
      "TanStack Query",
      "Tailwind",
      "Framer Motion",
      "GSAP",
    ],
  },
  {
    name: "Backend",
    icon: "backend",
    color: "mint",
    items: ["Node.js", "Express", "REST APIs", "WebSockets", "JWT", "Zod"],
  },
  {
    name: "Data",
    icon: "data",
    color: "sky",
    items: ["PostgreSQL", "MongoDB", "Supabase", "Drizzle", "Prisma", "Redis"],
  },
  {
    name: "AI & ML",
    icon: "ai",
    color: "butter",
    items: [
      "Gemini API",
      "OpenAI API",
      "scikit-learn",
      "NLP",
      "pandas",
      "NumPy",
      "LLM evaluation",
    ],
  },
  {
    name: "Testing & tools",
    icon: "tools",
    color: "pink",
    items: ["Git", "Playwright", "Vitest", "k6", "Postman", "Vercel"],
  },
  {
    name: "Creative",
    icon: "creative",
    color: "peach",
    items: [
      "Photoshop",
      "Illustrator",
      "Premiere Pro",
      "Lightroom",
      "Procreate",
      "Figma",
    ],
  },
] as const;

export const socials = [
  {
    name: "Email",
    handle: "dharmbharodiya@gmail.com",
    href: "mailto:dharmbharodiya@gmail.com",
    color: "butter",
  },
  {
    name: "GitHub",
    handle: "DharmBharodiya",
    href: "https://github.com/DharmBharodiya",
    color: "sky",
  },
  {
    name: "LinkedIn",
    handle: "dharm-bharodiya",
    href: "https://www.linkedin.com/in/dharm-bharodiya-8133711b0",
    color: "lilac",
  },
  {
    name: "Instagram",
    handle: "@456dharm",
    href: "https://instagram.com/456dharm",
    color: "pink",
  },
  {
    name: "Instagram (art)",
    handle: "@dharm_bharodiya",
    href: "https://instagram.com/dharm_bharodiya",
    color: "peach",
  },
] as const;
