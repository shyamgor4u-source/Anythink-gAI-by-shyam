/**
 * Single source of truth for brand + identity.
 * To rename the assistant, change ASSISTANT_NAME. Every scene, label, caption and wake phrase reads it from here.
 */
export const ASSISTANT_NAME = "Friday" as const; // the assistant Shyam is building for himself (chosen 11 Dec 2026)

export const BRAND = {
  /** Wordmark is rendered as: "Anythink" + gold "/" + "g AI" */
  name: "Anythink/g AI",
  before: "Anythink",
  slash: "/",
  after: "g AI",
  tagline: "Every click changes the story.",
} as const;

export const PALETTE = {
  night: "#070605",
  paper: "#F3EFE6",
  gold: "#E0B15A",
  ribbon: "#A3221C", // F03–F05 only
  cyan: "#7FD3E6", // F06–F07 only
  ash: "#A39C91",
} as const;

export const PERSON = {
  name: "Shyam Gor",
  role: "Global Manager, Resource & Talent Management at CIGNEX, Ahmedabad.",
  years: "13+",
  email: "shyam.gor@outlook.com",
  headshot: `${import.meta.env.BASE_URL}images/shyam-headshot-formal.jpg`,
} as const;

export const LINKS = {
  youtubeEpisode: "https://www.youtube.com/watch?v=WWgrFGLodHE&t=215s",
  instagramParallel: "https://instagram.com/theparallel_us",
  instagramTools: "https://instagram.com/toolsyourway",
  youtubeChannel: "https://youtube.com/@theparallelus",
  linkedin: "https://linkedin.com/in/shyamgor",
  x: "https://x.com/shyam_gor37174",
  email: "mailto:shyam.gor@outlook.com",
} as const;

export const SOCIALS = [
  { label: "LinkedIn", href: LINKS.linkedin },
  { label: "X", href: LINKS.x },
  { label: "YouTube", href: LINKS.youtubeChannel },
  { label: "Instagram · TheParallelUs", href: LINKS.instagramParallel },
  { label: "Instagram · @toolsyourway", href: LINKS.instagramTools },
  { label: "Email", href: LINKS.email },
] as const;
