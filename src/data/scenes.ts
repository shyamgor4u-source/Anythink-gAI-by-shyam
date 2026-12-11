import { ASSISTANT_NAME } from "../config/brand";

export type Mood = "night" | "red" | "cyan" | "gold";
export type Branch = "Entry" | "Crossroads" | "A feeling" | "A problem" | "A dream" | "Ending";

export type SceneId =
  | "prelude" | "thinker" | "crossroads" | "banaras-2005" | "parallel-us" | "made-with-ai"
  | "friday" | "hiring" | "slatora" | "slatora-edits" | "services" | "builder" | "contact";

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

export const SCENES: Scene[] = [
  { f: "F00", id: "prelude", title: "Prelude: the drop", branch: "Entry", mood: "night",
    eyebrow: "Prelude", headline: "Anythink/g AI", lines: ["Every click changes the story."] },
  { f: "F01", id: "thinker", title: "The Thinker", branch: "Entry", mood: "night",
    eyebrow: "Anythink/g AI", headline: "Anything you can think, you can build.", accent: "think,",
    lines: ["This is the story of one thought and everything it became: a love story, an assistant, a business, and the things we build for you."],
    image: `${import.meta.env.BASE_URL}images/f01-thinker.jpg`, focus: [0.72, 0.5], focusMobile: 0.95, imageAmount: 1 },
  { f: "F02", id: "crossroads", title: "Three thoughts", branch: "Crossroads", mood: "night",
    eyebrow: "Choose a thought", headline: "Every story starts with a feeling, a problem or a dream.", accent: "dream.",
    lines: [], image: `${import.meta.env.BASE_URL}images/f02-crossroads.jpg`, focus: [0.68, 0.5], focusMobile: 0.94, imageAmount: 1 },
  { f: "F03", id: "banaras-2005", title: "Banaras, 2005", branch: "A feeling", mood: "red",
    eyebrow: "Chapter one · A feeling", headline: "Two people. One childhood. Different lives.", accent: "childhood.",
    lines: [
      "Banaras, 2005. She talks, he listens. Then she leaves for another city and asks him one thing: don't forget me.",
      "The Parallel Us is an AI-made YouTube series about a childhood love that never really ended.",
    ], image: `${import.meta.env.BASE_URL}images/f04-parallel-us.jpg`, focus: [0.95, 0.5], focusMobile: 1, imageAmount: 0.85 },
  { f: "F04", id: "parallel-us", title: "Mumbai Central, 2026", branch: "A feeling", mood: "red",
    eyebrow: "Mumbai Central · 2026", headline: "Twenty-one years later, they meet again.", accent: "again.",
    lines: ["प्यार ग़लत नहीं था... बस ज़िंदगी ग़लत वक़्त पर मिली।", "The love wasn't wrong. Life just came at the wrong time."],
    image: `${import.meta.env.BASE_URL}images/f04-parallel-us.jpg`, focus: [0.05, 0.5], focusMobile: 0, imageAmount: 0.9 },
  { f: "F05", id: "made-with-ai", title: "Made with AI", branch: "A feeling", mood: "red",
    eyebrow: "Behind the series", headline: "Written by a person. Brought to life with AI.", accent: "person.",
    lines: ["The story is written by hand. The characters, voices and scenes are AI-generated.", "The same way of making powers the studio in the next chapter."],
    image: `${import.meta.env.BASE_URL}images/f04-parallel-us.jpg`, focus: [0.4, 0.5], focusMobile: 0.4, imageAmount: 0.35 },
  { f: "F06", id: "friday", title: `${A} wakes`, branch: "A problem", mood: "cyan",
    eyebrow: `Chapter two · ${A}`, headline: `Say ${A}. It wakes.`, accent: `${A}.`,
    lines: [`${A} is the voice-first assistant Shyam is building for himself. It plans the day, researches, drafts and remembers, and asks for his yes before it sends, books, dials or posts anything.`] },
  { f: "F07", id: "hiring", title: "Hiring, with a co-pilot", branch: "A problem", mood: "cyan",
    eyebrow: "Chapter two · Work", headline: "Hiring, with a co-pilot.", accent: "co-pilot.",
    lines: ["An AI recruiter co-pilot and workforce management platform, built on 13+ years of hiring and resource management.", "It reads for context, not keywords, and helps plan who works on what."] },
  { f: "F08", id: "slatora", title: "Slatora", branch: "A dream", mood: "gold",
    eyebrow: "Chapter three · A dream", headline: "Slatora. The Creative Intelligence Platform.", accent: "Intelligence",
    lines: ["The broader future business and product vision. It will take longer to build than the studio that follows.", "At its centre is Zenith, the business brain. Zenith is still in discovery, and it's coming later."] },
  { f: "F09", id: "slatora-edits", title: "SlatoraEdits: the Director's studio", branch: "A dream", mood: "gold",
    eyebrow: "SlatoraEdits · Getting ready for Pilot", headline: "SlatoraEdits. Make and edit AI video.", accent: "edit",
    lines: ["The first product under the Slatora brand: a web platform where creators turn prompts and their own media into AI video and creative assets, then review and download them.", "Your media stays private to your account. Costs, status and refunds are shown clearly."],
    image: `${import.meta.env.BASE_URL}images/f10-director-studio.jpg`, focus: [0.75, 0.5], focusMobile: 1, imageAmount: 0.42 },
  { f: "F10", id: "services", title: "We build it for you", branch: "A dream", mood: "gold",
    eyebrow: "Services", headline: "Think it. We'll build it.", accent: "build",
    lines: [] },
  { f: "F11", id: "builder", title: "The Builder", branch: "Ending", mood: "night",
    eyebrow: "The person behind the thought", headline: "Shyam Gor", accent: "Gor",
    lines: [
      "13+ years in talent acquisition and resource management.",
      "Global Manager, Resource & Talent Management at CIGNEX, Ahmedabad.",
      `Building AI in public: a love story, ${A} (the assistant he's building for himself), a hiring co-pilot and a studio.`,
    ] },
  { f: "F12", id: "contact", title: "Your thought next", branch: "Ending", mood: "night",
    eyebrow: "Your turn", headline: "What will you think next?", accent: "think",
    lines: ["Tell us the idea. We'll reply with how we'd build it."] },
];

export const sceneIndex = (id: SceneId) => SCENES.findIndex((s) => s.id === id);
export const isSceneId = (v: string): v is SceneId => SCENES.some((s) => s.id === v);

export const ORBS = [
  { key: "red", color: "#A3221C", glow: "#ff4a3d", label: "I feel something", sub: "a love story", to: "banaras-2005" as SceneId, uv: [0.553, 0.175] },
  { key: "cyan", color: "#7FD3E6", glow: "#9fe9ff", label: "I need a hand", sub: `${A}, and a hiring co-pilot`, to: "friday" as SceneId, uv: [0.645, 0.172] },
  { key: "gold", color: "#E0B15A", glow: "#ffd27a", label: "I want to make something", sub: "Slatora, and the studio being built first", to: "slatora" as SceneId, uv: [0.733, 0.172] },
] as const;

/** Which scenes count as "visited" for each orb (for the thin gold ring) */
export const ORB_BRANCH: Record<string, SceneId[]> = {
  red: ["banaras-2005", "parallel-us", "made-with-ai"],
  cyan: ["friday", "hiring"],
  gold: ["slatora", "slatora-edits", "services"],
};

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

export const STUDIO_PANES = [
  { k: "prompt", title: "Prompt to video", note: "Model choice and credit cost shown before you submit." },
  { k: "media", title: "Your media", note: "An image or frame of your own becomes the starting point." },
  { k: "storyboard", title: "Storyboard and stills", note: "A grid of frames sketches itself before anything renders." },
  { k: "director", title: "Director assistance", note: "A brief written from your prompts and feedback." },
] as const;

export const SERVICES = [
  { k: "agents", title: "AI agents", line: "Dedicated agents that do one job well, for you or your team.", shape: "orb" },
  { k: "workflows", title: "AI workflows", line: "Multi-step work, from intake to output, run by AI with you approving.", shape: "chain" },
  { k: "automation", title: "AI automation", line: "The repetitive work across your tools, handled.", shape: "gear" },
  { k: "websites", title: "Websites", line: "Cinematic sites like this one.", shape: "window" },
  { k: "landing", title: "Landing pages", line: "One page, one offer, built to launch fast.", shape: "slab" },
  { k: "apps", title: "Apps", line: "Web and mobile applications with AI inside.", shape: "phone" },
] as const;
