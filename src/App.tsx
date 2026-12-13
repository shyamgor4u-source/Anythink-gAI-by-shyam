import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { SCENES, sceneIndex, type Scene, type SceneId } from "./data/scenes";
import { useStory } from "./story/useStory";
import { Chrome } from "./components/Chrome";
import StaticStage from "./stage/StaticStage";
import { hasWebGL, prefersReducedMotion } from "./lib/bus";
import { stage } from "./stage/stageControl";
import { foley } from "./audio/foley";
import * as S from "./scenes";

const LiquidStage = lazy(() => import("./stage/LiquidStage"));

export interface SceneProps { scene: Scene; go: (id: SceneId) => void; visited: Set<SceneId>; still: boolean }

const VIEWS: Record<SceneId, ComponentType<SceneProps>> = {
  prelude: S.Prelude, thinker: S.Thinker, "career-start": S.CareerStart, cignex: S.Cignex, reports: S.Reports, projects: S.Projects,
  "parallel-us": S.ParallelUs, "made-with-ai": S.MadeWithAI, copilot: S.Copilot, "creative-intelligence": S.CreativeIntelligence,
  studio: S.Studio, friday: S.AssistantWakes, builder: S.Builder, gift: S.Gift, contact: S.Contact,
};

const noop = () => {};

export default function App() {
  const { current, visited, go, step } = useStory();
  const scene = SCENES[sceneIndex(current)];
  const [still, setStill] = useState(() => prefersReducedMotion() || !hasWebGL());
  // the current scene is last; anything before it is melting out (same React instance, so it keeps its state)
  const [stack, setStack] = useState<Scene[]>([scene]);
  const prev = useRef<Scene>(scene);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setStill(mq.matches || !hasWebGL());
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);

  // keep the old scene on screen briefly so it can melt out
  useEffect(() => {
    if (prev.current.id === scene.id) return;
    prev.current = scene;
    setStack((s) => [...s.filter((x) => x.id !== scene.id).slice(-1), scene]);
    // reset any stage overrides a scene left behind
    stage.tint = null; stage.boost = 0; stage.wave = 0; stage.drain = 0; stage.still = null;
    foley.play("ripple");
    const t = setTimeout(() => setStack([scene]), 700);
    return () => clearTimeout(t);
  }, [scene]);

  // arrow keys + swipe move one scene
  useEffect(() => {
    const typing = (el: EventTarget | null) => el instanceof HTMLElement && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);
    const key = (e: KeyboardEvent) => {
      if (typing(e.target) || document.querySelector("[role=dialog]")) return;
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    let sx = 0, sy = 0, st = 0;
    const ts = (e: TouchEvent) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now(); };
    const te = (e: TouchEvent) => {
      if (typing(e.target)) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Date.now() - st < 700 && Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) step(dx < 0 ? 1 : -1);
    };
    window.addEventListener("keydown", key);
    window.addEventListener("touchstart", ts, { passive: true });
    window.addEventListener("touchend", te, { passive: true });
    return () => { window.removeEventListener("keydown", key); window.removeEventListener("touchstart", ts); window.removeEventListener("touchend", te); };
  }, [step]);

  const fallback = useMemo(() => <StaticStage scene={scene} />, [scene]);

  return (
    <div data-mood={scene.mood} className="fixed inset-0 h-[100dvh] w-full overflow-hidden bg-night text-paper select-none">
      {still ? <StaticStage scene={scene} /> : (
        <Suspense fallback={fallback}>
          <LiquidStage scene={scene} onFail={() => setStill(true)} />
        </Suspense>
      )}
      <main className="absolute inset-0 z-10" aria-live="polite">
        {stack.map((s) => {
          const View = VIEWS[s.id];
          const live = s.id === scene.id;
          return (
            <div key={s.id} data-mood={s.mood} className={"absolute inset-0 " + (live ? "scene-enter" : "scene-exit")} aria-hidden={!live || undefined} inert={!live || undefined}>
              <View scene={s} go={live ? go : noop} visited={visited} still={still} />
            </div>
          );
        })}
      </main>
      <Chrome current={current} visited={visited} go={go} hidden={scene.id === "prelude"} />
    </div>
  );
}
