declare module '*.js' {
  export function initInteractions(): () => void;
  export function initScene(): () => void;
}
