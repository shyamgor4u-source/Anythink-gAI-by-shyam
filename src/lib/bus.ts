/** Tiny event bus so any scene can drop ripples into the liquid stage. */
export type RippleEvent = { x: number; y: number; strength: number }; // x,y in CSS px
type Fn = (e: RippleEvent) => void;
const subs = new Set<Fn>();
export function onRipple(fn: Fn) { subs.add(fn); return () => { subs.delete(fn); }; }
export function ripple(x: number, y: number, strength = 1) { subs.forEach((f) => f({ x, y, strength })); }

/** Map a point in a 16:9 keyframe (u,v in 0..1) to viewport px using object-fit: cover with a focal point. */
export function coverPoint(u: number, v: number, vw: number, vh: number, fx = 0.5, fy = 0.5, aspect = 16 / 9) {
  const scale = Math.max(vw / aspect, vh); // image height in px
  const iw = scale * aspect, ih = scale;
  const ox = (vw - iw) * fx, oy = (vh - ih) * fy;
  return { x: ox + u * iw, y: oy + v * ih, s: ih };
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch { return false; }
}

/** Portrait screens show the key frame as a band at the top (stage above, text below). Keep in sync with liquid.glsl. */
export const PORTRAIT = { K: 0.56, TOP: 0.07, MAX_ASPECT: 0.9 };

export function imagePoint(u: number, v: number, vw: number, vh: number, focus: [number, number], focusMobile?: number) {
  const aspect = vw / vh, ia = 16 / 9;
  if (aspect < PORTRAIT.MAX_ASPECT) {
    const ih = vh * PORTRAIT.K, iw = ih * ia;
    if (iw >= vw) {
      const fx = focusMobile ?? focus[0];
      return { x: (vw - iw) * fx + u * iw, y: vh * PORTRAIT.TOP + v * ih, s: ih };
    }
  }
  return coverPoint(u, v, vw, vh, focus[0], focus[1], ia);
}
