import type { Mood } from "../data/scenes";

/** Mutable singleton the scenes poke to steer the living stage without re-rendering React. */
export const stage = {
  /** Temporary floor tint (F02 orb hover), hex or null */
  tint: null as string | null,
  /** Extra brightness 0..1 (F08 core hover, F10 pours) */
  boost: 0,
  /** Cyan sound-wave amplitude for F06 (0..1) */
  wave: 0,
  /** Where the next liquid wipe starts, in CSS px */
  wipeFrom: null as { x: number; y: number } | null,
  /** Desaturate the world (F02 hover drains colour) */
  drain: 0,
  /** F10 reel: the active VFX still shown as the stage key frame (16:9 only), or null */
  still: null as string | null,
};

export const MOOD_LIGHT: Record<Mood, string> = {
  night: "#E0B15A",
  red: "#C8382C",
  cyan: "#7FD3E6",
  gold: "#F2B54E",
};

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
