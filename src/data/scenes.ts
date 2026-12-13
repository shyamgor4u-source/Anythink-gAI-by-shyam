import { ASSISTANT_NAME } from "../config/brand";

export type Mood = "night" | "red" | "cyan" | "gold";
export type Branch = "Entry" | "Career" | "Reports" | "Builds" | "A love story" | "Now building" | "Ending";

export type SceneId =
  | "prelude" | "thinker" | "career-start" | "cignex" | "reports" | "projects" | "parallel-us" | "made-with-ai"
  | "copilot" | "creative-intelligence" | "studio" | "friday" | "builder" | "gift" | "contact";

export interface Scene {
  f: string;
  id: SceneId; // also the URL hash
  title: string;
  branch: Branch;
  mood: Mood;
  eyebrow: string;
  headline: string;
  /** One word of the headline set in the italic serif accent */
  accent?: string;
  lines: string[];
  /** Keyframe image used by the liquid stage and the reduced-motion still film */
  image?: string;
  /** Horizontal / vertical focal point of the keyframe (object-position) */
  focus?: [number, number];
  /** Horizontal focal point on portrait phones, where the key frame is a band above the text */
  focusMobile?: number;
  /** How strongly the keyframe shows through the liquid (0..1) */
  imageAmount?: number;
}

const A = ASSISTANT_NAME;
const IMG = (f: string) => `${import.meta.env.BASE_URL}images/${f}`;

export const SCENES: Scene[] = [
  { f: "F00", id: "prelude", title: "Prelude: the drop", branch: "Entry", mood: "night",
    eyebrow: "Prelude", headline: "Anythink/g AI", lines: ["Every click changes the story."] },
  { f: "F01", id: "thinker", title: "The Thinker", branch: "Entry", mood: "night",
    eyebrow: "Anythink/g AI · by Shyam Gor", headline: "Anything you can think, you can build.", accent: "think,",
    lines: ["This is the story of one career and everything it became: thirteen years of hiring, the dashboards, the first builds, a love story, and what's being built now. And a gift at the end."],
    image: IMG("f01-thinker.jpg"), focus: [0.72, 0.5], focusMobile: 0.95, imageAmount: 1 },
  { f: "F02", id: "career-start", title: "Where it started, 2010", branch: "Career", mood: "night",
    eyebrow: "Chapter one · Where it started", headline: "Before the AI, there were people.", accent: "people.",
    lines: ["Thirteen-plus years of finding people, hiring them and planning where they work. It started in Mumbai, in 2010."] },
  { f: "F03", id: "cignex", title: "CIGNEX, 2014 to today", branch: "Career", mood: "cyan",
    eyebrow: "Chapter one · Thirteen years at CIGNEX", headline: "One company. Every rung.", accent: "rung.",
    lines: ["From Talent Acquisition Executive in 2014 to Global Manager, Resource & Talent Management since October 2023, in Ahmedabad."] },
  { f: "F04", id: "reports", title: "Power BI, Looker Studio & reports", branch: "Reports", mood: "cyan",
    eyebrow: "Chapter two · Power BI, Looker Studio & reports", headline: "From spreadsheets to decision systems.", accent: "decision",
    lines: ["Manual trackers became Power BI and Looker Studio dashboards and automated leadership reports: hiring funnels, utilization, bench and cost, visible in real time at CXO level."] },
  { f: "F05", id: "projects", title: "Small projects", branch: "Builds", mood: "gold",
    eyebrow: "Chapter three · Small projects", headline: "Then he started building.", accent: "building.",
    lines: ["Hands-on tools for real problems, built with AI. Six moulds: click one and it sets."] },
  { f: "F06", id: "parallel-us", title: "The Parallel Us", branch: "A love story", mood: "red",
    eyebrow: "Chapter four · The Parallel Us", headline: "Two people. One childhood. Different lives.", accent: "childhood.",
    lines: ["प्यार ग़लत नहीं था... बस ज़िंदगी ग़लत वक़्त पर मिली।", "The love wasn't wrong. Life just came at the wrong time.",
      "Banaras, 2005 to Mumbai, 2026: an AI-made Hindi series about a childhood love that never really ended."],
    image: IMG("f04-parallel-us.jpg"), focus: [0.05, 0.5], focusMobile: 0, imageAmount: 0.6 },
  { f: "F07", id: "made-with-ai", title: "Made with AI", branch: "A love story", mood: "red",
    eyebrow: "Behind the series", headline: "Written by a person. Brought to life with AI.", accent: "person.",
    lines: ["The story is written by hand. The characters, voices and scenes are AI-generated.", "The same craft powers what's being built now."],
    image: IMG("f04-parallel-us.jpg"), focus: [0.4, 0.5], focusMobile: 0.4, imageAmount: 0.35 },
  { f: "F08", id: "copilot", title: "Workforce management & recruiter co-pilot", branch: "Now building", mood: "cyan",
    eyebrow: "Now building · 1 of 3", headline: "Hiring, with a co-pilot.", accent: "co-pilot.",
    lines: ["AI-powered workforce management and an AI recruiter co-pilot, built on 13+ years of hiring and resource management.", "It reads for context, not keywords, and helps plan who works on what."] },
  { f: "F09", id: "creative-intelligence", title: "The Creative Intelligence Platform", branch: "Now building", mood: "gold",
    eyebrow: "Now building · 2 of 3", headline: "The Creative Intelligence Platform.", accent: "Intelligence",
    lines: ["The broader business and product vision, and the longest build of the three.", "At its centre is a business brain. It's still in discovery, and it's coming later."] },
  { f: "F10", id: "studio", title: "Video & image generation", branch: "Now building", mood: "gold",
    eyebrow: "Now building · 3 of 3", headline: "Video & image generation, with a director's cut.", accent: "director's",
    lines: ["Prompt writing, image and video generation and director's cuts, in one studio.", "Turn prompts and your own media into AI video and movie-grade stills, then review and download them. Your media stays private to your account; costs and status are shown clearly."],
    image: IMG("vfx-empire-suit.jpg"), focus: [0.12, 0.5], focusMobile: 0.08, imageAmount: 0.3 },
  { f: "F11", id: "friday", title: `${A} wakes`, branch: "Now building", mood: "cyan",
    eyebrow: `Alongside · ${A}`, headline: `Say ${A}. It wakes.`, accent: `${A}.`,
    lines: [`${A} is the voice-first assistant Shyam is building for himself. It plans the day, researches, drafts and remembers, and asks for his yes before it sends, books, dials or posts anything.`] },
  { f: "F12", id: "builder", title: "The Builder", branch: "Ending", mood: "night",
    eyebrow: "The person behind the thought", headline: "Shyam Gor", accent: "Gor",
    lines: [
      "13+ years in global talent acquisition and resource management.",
      "Global Manager, Resource & Talent Management at CIGNEX, Ahmedabad.",
      `Building AI in public: dashboards, small builds, The Parallel Us, ${A}, and three platforms in the making.`,
    ] },
  { f: "F13", id: "gift", title: "A gift for you", branch: "Ending", mood: "gold",
    eyebrow: "Before you go · A gift for you", headline: "Ten AI skills. Yours, free.", accent: "free.",
    lines: ["10 ready-to-use AI skills. Free. No sign-up.", "The Anythink/g AI Everyday Skills pack. Paste one into ChatGPT, Claude or Gemini. It asks a few questions, then shows you a draft to approve."] },
  { f: "F14", id: "contact", title: "Your thought next", branch: "Ending", mood: "night",
    eyebrow: "Your turn", headline: "What will you think next?", accent: "think",
    lines: ["Tell us the idea. We'll reply with how we'd build it."] },
];

export const sceneIndex = (id: SceneId) => SCENES.findIndex((s) => s.id === id);
export const isSceneId = (v: string): v is SceneId => SCENES.some((s) => s.id === v);

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen"];
export const SCENE_COUNT_WORD = WORDS[SCENES.length] ?? String(SCENES.length);

/** The three droplets the Thinker's thought splits into (chapter colours) */
export const ORBS = [
  { key: "red", color: "#A3221C", glow: "#ff4a3d" },
  { key: "cyan", color: "#7FD3E6", glow: "#9fe9ff" },
  { key: "gold", color: "#E0B15A", glow: "#ffd27a" },
] as const;

/* ---------- Chapter one: the career (verified from linkedin.com/in/shyamgor) ---------- */
export const CAREER_START = [
  { year: "2010", place: "Mumbai", role: "Customer Service Representative", org: "Vodafone", when: "Mar – May 2010",
    note: "The first job: on the front line with customers." },
  { year: "2010–12", place: "Mumbai", role: "Purchase & Sale Associate", org: "R.K. Associates", when: "Jun 2010 – Dec 2012",
    note: "Where he first began recruiting and training new staff." },
  { year: "2013", place: "Ahmedabad", role: "Senior Consultant → Team Manager, Recruitment & HR Supervisor", org: "Equuleus Consultancy Services", when: "Jan 2013 – Jan 2014",
    note: "Full-time recruitment: technical and Middle East bulk and lateral searches, and weekly operational reports." },
] as const;

export const CIGNEX_LADDER = [
  { role: "Talent Acquisition Executive", note: "Joined in 2014. Annual Award 2015: Business Enabler, Above & Beyond." },
  { role: "Senior Executive, Talent Acquisition", note: "" },
  { role: "Talent Acquisition Manager · Assistant Manager, Resource & Talent Management", note: "" },
  { role: "Manager, HRBP", note: "" },
  { role: "Senior Manager, TA · Resource Management · HRBP", note: "" },
  { role: "Global Manager, Resource & Talent Management", note: "October 2023 to present." },
] as const;

export const OUTCOMES = [
  { v: "75–85%", k: "Offer-to-join ratio", s: "across 12+ consecutive quarters" },
  { v: "<8%", k: "Bench / non-billable", s: "~6–8%, through forecasting and redeployment" },
  { v: "50%+", k: "Non-agency hiring", s: "referrals, social and digital sourcing" },
] as const;

/* ---------- Chapter two: reports ---------- */
export const REPORT_STEPS = [
  { k: "sheet", title: "Spreadsheets", note: "Where it began: manual trackers, updated by hand." },
  { k: "powerbi", title: "Power BI", note: "Utilization, bench and cost on one live page." },
  { k: "looker", title: "Looker Studio", note: "Hiring funnels as shareable, real-time dashboards." },
  { k: "report", title: "Leadership reports", note: "Automated reports that turn the numbers into CXO decisions." },
] as const;

/* ---------- Chapter three: small projects ---------- */
export const PROJECTS = [
  { k: "survey", title: "AI Survey Platform", line: "An AI-powered platform for building surveys and making sense of the answers.", shape: "survey" },
  { k: "reconcify", title: "Reconcify", line: "Reconciliation work that used to take hours, matched and checked with AI.", shape: "reconcile" },
  { k: "rm-app", title: "AI Resource Management App", line: "An internal app for planning who works on what, with AI in the loop.", shape: "people" },
  { k: "websites", title: "Websites", line: "Cinematic, story-driven sites, like this one.", shape: "window" },
  { k: "landing", title: "Landing pages", line: "One page, one offer, built to launch fast.", shape: "slab" },
  { k: "agents", title: "AI agents & workflows", line: "Agents that do one job well, and multi-step workflows they run while a person approves.", shape: "chain" },
] as const;

/* ---------- Chapter four: The Parallel Us ---------- */
export const PARALLEL_SNAPS = [
  { src: IMG("parallel-us-snap-1.jpg"), alt: "Krishna on a Mumbai rooftop at night, smiling at his phone", cap: "Krishna · Mumbai, 2026" },
  { src: IMG("parallel-us-snap-2.jpg"), alt: "Meera in a teal saree on a call, in a warm lamp-lit room", cap: "Meera · the call" },
  { src: IMG("parallel-us-snap-3.jpg"), alt: "Meera smiling at her phone late at night", cap: "Meera · late night" },
  { src: IMG("parallel-us-snap-4.jpg"), alt: "Krishna on a video call, seen on a phone screen", cap: "Krishna · on her screen" },
] as const;
export const PARALLEL_THUMB = IMG("parallel-us-ep01.jpg");

export const FILMSTRIP = [
  { k: "Script", front: "01", title: "Script", body: "Written by hand: every scene, every silence, in Hindi and English." },
  { k: "Character sheet", front: "02", title: "Character sheet", body: "Faces, outfits and turnarounds generated and locked, so the two of them stay themselves across 21 years." },
  { k: "Voice", front: "03", title: "Voice", body: "AI voices tuned line by line to carry the hesitation in what they don't say." },
  { k: "Final shot", front: "04", title: "Final shot", body: "Scenes generated, graded and cut into the episode you can watch on YouTube." },
];

export const ASSISTANT_STATES = [
  { k: "Asleep", caption: `Asleep. Waiting for 'Wake up ${A}', or a clap.` },
  { k: "Listening", caption: "Listening." },
  { k: "Thinking", caption: "Thinking. Reading only; nothing is sent." },
  { k: "Approve", caption: "Approve, edit or cancel?" },
];

export const HIRING_STEPS = ["Find", "Screen for context", "Match", "Plan the bench"];

/* ---------- F10: the VFX reel (AI-generated stills of Shyam) ---------- */
export const VFX_STILLS = [
  { k: "suit", src: IMG("vfx-empire-suit.jpg"), take: "Take 01", cap: "The suit", note: "Golden hour · on the edge", portrait: false, pos: "55% 40%",
    alt: "AI-generated movie still: Shyam Gor in a black three-piece suit, standing on the edge of the Empire State Building at golden hour" },
  { k: "jump", src: IMG("vfx-empire-jump.jpg"), take: "Take 02", cap: "The leap", note: "Night rain · mid-air", portrait: false, pos: "55% 35%",
    alt: "AI-generated movie still: Shyam Gor in a leather jacket, leaping off the Empire State Building at night in the rain" },
  { k: "walk", src: IMG("vfx-empire-walk.jpg"), take: "Take 03", cap: "The trench coat", note: "Blue hour · steel beam", portrait: false, pos: "45% 40%",
    alt: "AI-generated movie still: Shyam Gor in a camel trench coat, walking a steel beam high above Manhattan at blue hour" },
  { k: "kurta", src: IMG("vfx-empire-kurta.jpg"), take: "Take 04", cap: "The kurta", note: "Sunrise · on the ledge", portrait: true, pos: "50% 50%",
    alt: "AI-generated movie still: Shyam Gor in a white kurta and Nehru jacket, sitting on a ledge of the Empire State Building at sunrise" },
] as const;

/* ---------- F13: the free gift ---------- */
export const GIFT = {
  file: "anythinkg-ai-everyday-skills.zip",
  zip: `${import.meta.env.BASE_URL}gift/anythinkg-ai-everyday-skills.zip`,
  size: "40 KB",
  name: "Anythink/g AI Everyday Skills",
} as const;
export const GIFT_SKILLS = [
  "What should I do today?", "Explain this simply", "Translate my message", "Write my work update", "Clean up this list",
  "Turn this into a post", "Notes to checklist", "Polish my email", "Write my follow-up", "Summarize this",
] as const;

export const STUDIO_PANES = [
  { k: "prompt", title: "Prompt writing", note: "Write the prompt; model and credit cost shown before you submit." },
  { k: "media", title: "Your media", note: "An image or frame of your own becomes the starting point." },
  { k: "storyboard", title: "Images & stills", note: "A grid of frames sketches itself before anything renders." },
  { k: "director", title: "Director's cut", note: "A brief written from your prompts and feedback." },
] as const;
