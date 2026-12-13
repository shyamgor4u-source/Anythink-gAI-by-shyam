import { useEffect, useRef } from "react";
import * as THREE from "three";
import { frag, vert } from "./liquid.glsl";
import { onRipple } from "../lib/bus";
import type { Scene } from "../data/scenes";
import { MOOD_LIGHT, hexToRgb, stage } from "./stageControl";

const MOOD_NUM = { night: 0, red: 1, cyan: 2, gold: 3 } as const;
const MAX_RIPPLES = 16;

interface Props { scene: Scene; onFail: () => void }

/** Full-viewport real-time liquid stage (Three.js + a single fragment shader). */
export default function LiquidStage({ scene, onFail }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const api = useRef<{ setScene: (s: Scene) => void } | null>(null);
  const sceneRef = useRef(scene);

  useEffect(() => {
    const host = hostRef.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: "high-performance" });
    } catch {
      onFail();
      return;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x070605, 1);
    host.appendChild(renderer.domElement);
    renderer.domElement.setAttribute("aria-hidden", "true");

    const loader = new THREE.TextureLoader();
    const cache = new Map<string, THREE.Texture>();
    const blank = new THREE.DataTexture(new Uint8Array([7, 6, 5, 255]), 1, 1);
    blank.needsUpdate = true;
    const getTex = (src?: string) => {
      if (!src) return blank;
      let t = cache.get(src);
      if (!t) {
        t = loader.load(src);
        t.colorSpace = THREE.SRGBColorSpace;
        t.minFilter = THREE.LinearFilter;
        t.generateMipmaps = false;
        cache.set(src, t);
      }
      return t;
    };
    [`${import.meta.env.BASE_URL}images/f01-thinker.jpg`, `${import.meta.env.BASE_URL}images/f02-crossroads.jpg`, `${import.meta.env.BASE_URL}images/f04-parallel-us.jpg`, `${import.meta.env.BASE_URL}images/f10-director-studio.jpg`].forEach(getTex);

    const rip = Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4(0, 0, -10, 0));
    const uniforms = {
      uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uRip: { value: rip },
      uTexA: { value: blank as THREE.Texture }, uTexB: { value: blank as THREE.Texture },
      uHasA: { value: 0 }, uHasB: { value: 0 },
      uFocusA: { value: new THREE.Vector2(0.5, 0.5) }, uFocusB: { value: new THREE.Vector2(0.5, 0.5) },
      uAmtA: { value: 0 }, uAmtB: { value: 0 }, uFocusMA: { value: 0.5 }, uFocusMB: { value: 0.5 },
      uColA: { value: new THREE.Vector3(...hexToRgb(MOOD_LIGHT.night)) }, uColB: { value: new THREE.Vector3(...hexToRgb(MOOD_LIGHT.night)) },
      uMoodA: { value: 0 }, uMoodB: { value: 0 },
      uWipe: { value: 1 }, uWipeC: { value: new THREE.Vector2(0.5, 0.5) },
      uTint: { value: new THREE.Vector3(0, 0, 0) }, uTintAmt: { value: 0 },
      uBoost: { value: 0 }, uWave: { value: 0 }, uDrain: { value: 0 }, uFlash: { value: 0 }, uIntro: { value: 0 },
    };
    const material = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    const sceneG = new THREE.Scene();
    sceneG.add(mesh);
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    let w = 1, h = 1;
    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      uniforms.uRes.value.set(w * dpr, h * dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    const clock = new THREE.Clock();
    let ri = 0;
    const addRipple = (x: number, y: number, s: number) => {
      rip[ri].set(x / w, 1 - y / h, uniforms.uTime.value, s);
      ri = (ri + 1) % MAX_RIPPLES;
    };
    const offRip = onRipple((e) => addRipple(e.x, e.y, e.strength));

    let lastX = -999, lastY = -999, lastT = 0;
    const target = new THREE.Vector2(0.5, 0.5);
    const onMove = (e: PointerEvent) => {
      target.set(e.clientX / w, e.clientY / h);
      const now = performance.now();
      if (now - lastT > 70 && Math.hypot(e.clientX - lastX, e.clientY - lastY) > 26) {
        addRipple(e.clientX, e.clientY, 0.28);
        lastX = e.clientX; lastY = e.clientY; lastT = now;
      }
    };
    const onDown = (e: PointerEvent) => { addRipple(e.clientX, e.clientY, 0.9); stage.wipeFrom = { x: e.clientX, y: e.clientY }; };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });

    // scene state
    let wipeStart = -10;
    const tintCol = new THREE.Vector3();
    let currentId = "";
    let currentSrc: string | undefined;
    let appliedStill: string | null = null;
    const setScene = (s: Scene) => {
      if (s.id === currentId) return;
      currentId = s.id;
      currentSrc = s.image; appliedStill = stage.still;
      // B -> A
      uniforms.uTexA.value = uniforms.uTexB.value; uniforms.uHasA.value = uniforms.uHasB.value;
      uniforms.uFocusA.value.copy(uniforms.uFocusB.value); uniforms.uAmtA.value = uniforms.uAmtB.value; uniforms.uFocusMA.value = uniforms.uFocusMB.value;
      uniforms.uColA.value.copy(uniforms.uColB.value); uniforms.uMoodA.value = uniforms.uMoodB.value;
      uniforms.uTexB.value = getTex(s.image); uniforms.uHasB.value = s.image ? 1 : 0;
      uniforms.uFocusB.value.set(...(s.focus ?? [0.5, 0.5]));
      uniforms.uFocusMB.value = s.focusMobile ?? s.focus?.[0] ?? 0.5;
      uniforms.uAmtB.value = s.image ? (s.imageAmount ?? 0.8) : 0;
      uniforms.uColB.value.set(...hexToRgb(MOOD_LIGHT[s.mood]));
      uniforms.uMoodB.value = MOOD_NUM[s.mood];
      const from = stage.wipeFrom ?? { x: w * 0.5, y: h * 0.5 };
      uniforms.uWipeC.value.set(from.x / w, 1 - from.y / h);
      wipeStart = uniforms.uTime.value;
      uniforms.uFlash.value = 1;
      addRipple(from.x, from.y, 1.2);
    };
    // F10 reel: swap the key frame to the active still with a liquid wipe
    const swapStill = (src: string) => {
      if (src === currentSrc) return;
      currentSrc = src;
      uniforms.uTexA.value = uniforms.uTexB.value; uniforms.uHasA.value = uniforms.uHasB.value;
      uniforms.uFocusA.value.copy(uniforms.uFocusB.value); uniforms.uAmtA.value = uniforms.uAmtB.value; uniforms.uFocusMA.value = uniforms.uFocusMB.value;
      uniforms.uColA.value.copy(uniforms.uColB.value); uniforms.uMoodA.value = uniforms.uMoodB.value;
      uniforms.uTexB.value = getTex(src); uniforms.uHasB.value = 1;
      const from = stage.wipeFrom ?? { x: w * 0.66, y: h * 0.5 };
      uniforms.uWipeC.value.set(from.x / w, 1 - from.y / h);
      wipeStart = uniforms.uTime.value;
    };
    api.current = { setScene };
    setScene(sceneRef.current);
    uniforms.uWipe.value = 1; wipeStart = -10; // first scene appears without a wipe

    let raf = 0;
    let running = true;
    const tick = () => {
      if (!running) return;
      if (stage.still !== appliedStill) { appliedStill = stage.still; if (appliedStill) swapStill(appliedStill); }
      raf = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = (uniforms.uTime.value += dt);
      uniforms.uMouse.value.lerp(target, 0.05);
      const wt = (t - wipeStart) / 1.5;
      uniforms.uWipe.value = wt >= 1 ? 1 : 1 - Math.pow(1 - Math.max(wt, 0), 3);
      uniforms.uIntro.value = Math.min(1, uniforms.uIntro.value + dt * 0.7);
      uniforms.uFlash.value *= Math.pow(0.04, dt);
      if (stage.tint) tintCol.set(...hexToRgb(stage.tint));
      uniforms.uTint.value.lerp(tintCol, 0.08);
      uniforms.uTintAmt.value += ((stage.tint ? 1 : 0) - uniforms.uTintAmt.value) * 0.08;
      uniforms.uBoost.value += (stage.boost - uniforms.uBoost.value) * 0.06;
      uniforms.uWave.value += (stage.wave - uniforms.uWave.value) * 0.05;
      uniforms.uDrain.value += (stage.drain - uniforms.uDrain.value) * 0.08;
      renderer.render(sceneG, camera);
    };
    tick();
    const onVis = () => {
      if (document.hidden) { running = false; cancelAnimationFrame(raf); }
      else if (!running) { running = true; clock.getDelta(); tick(); }
    };
    document.addEventListener("visibilitychange", onVis);
    renderer.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); onFail(); });

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      offRip();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("visibilitychange", onVis);
      material.dispose(); mesh.geometry.dispose(); cache.forEach((t) => t.dispose()); blank.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      api.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    sceneRef.current = scene;
    api.current?.setScene(scene);
  }, [scene]);

  return <div ref={hostRef} className="fixed inset-0 z-0" />;
}
