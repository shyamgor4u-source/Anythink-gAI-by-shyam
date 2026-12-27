let read = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export function setMotionPausedState(fn) { read = fn; }
export function isMotionPaused() { return read(); }
