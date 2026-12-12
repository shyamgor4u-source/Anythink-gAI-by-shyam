import { useCallback, useEffect, useState } from "react";
import type { SceneProps } from "../App";
import { SceneLayout, Lines } from "../components/SceneLayout";
import { Wordmark } from "../components/Wordmark";
import { Btn, Actions, Droplet } from "./ui";
import { BRAND } from "../config/brand";
import { ORBS, SCENE_COUNT_WORD } from "../data/scenes";
import { imagePoint, ripple } from "../lib/bus";
import { useViewport } from "../lib/useViewport";
import { foley } from "../audio/foley";
import { stage } from "../stage/stageControl";

/* ---------------- F00 Prelude: the drop ---------------- */
export function Prelude({ go, still }: SceneProps) {
  const vp = useViewport();
  const [phase, setPhase] = useState(still ? 3 : 0); // 0 falling, 1 impact, 2 wordmark, 3 ready
  const [leaving, setLeaving] = useState(false);
  const floorY = vp.h * 0.6;

  useEffect(() => {
    if (still) return;
    const t1 = setTimeout(() => { setPhase(1); ripple(vp.w / 2, floorY, 1.6); foley.play("plop"); }, 900);
    const t2 = setTimeout(() => { setPhase(2); ripple(vp.w / 2, floorY, 0.8); }, 1300);
    const t3 = setTimeout(() => setPhase(3), 2300);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const enter = useCallback(() => {
    if (leaving) return;
    setLeaving(true);
    stage.wipeFrom = { x: window.innerWidth / 2, y: window.innerHeight * 0.6 };
    ripple(window.innerWidth / 2, window.innerHeight * 0.6, 1.4);
    foley.play("ripple");
    setTimeout(() => go("thinker"), still ? 50 : 650);
  }, [go, leaving, still]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); enter(); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [enter]);

  return (
    <div className="absolute inset-0 cursor-pointer" onClick={enter} role="button" tabIndex={-1} aria-label="Enter the story">
      <div className="absolute inset-0 transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)]"
        style={{ transform: leaving ? "scale(1.6)" : "none", opacity: leaving ? 0 : 1, filter: leaving ? "blur(10px)" : "none" }}>
        {/* the droplet */}
        <div className="absolute left-1/2 -translate-x-1/2" style={{
          top: phase === 0 ? -60 : floorY - 30,
          transition: phase === 0 ? "none" : "top .9s cubic-bezier(.55,0,1,.45), opacity .2s",
          opacity: phase >= 1 ? 0 : 1, animation: phase === 0 && !still ? "dropFall .9s cubic-bezier(.55,0,1,.45) forwards" : undefined,
        }}>
          <Droplet size={18} />
        </div>
        {leaving && <div className="absolute left-1/2 -translate-x-1/2" style={{ top: floorY - 30, animation: "dropRise .6s cubic-bezier(.22,1,.36,1) forwards" }}><Droplet size={18} /></div>}
        {/* rings (also the reduced-motion version of the ripples) */}
        {phase >= 1 && [0, 1, 2].map((i) => (
          <span key={i} className="absolute left-1/2 rounded-[50%] border border-gold/40 pointer-events-none"
            style={{ top: floorY, width: 40, height: 10, transform: "translate(-50%,-50%)", animation: `ringOut 2.4s ${i * 0.25}s cubic-bezier(.22,1,.36,1) forwards` }} />
        ))}
        <div className="absolute inset-x-0 flex flex-col items-center text-center px-6" style={{ top: floorY - Math.min(vp.w * 0.16, 170) - 40 }}>
          <div className="eyebrow mb-5 transition-opacity duration-1000" style={{ opacity: phase >= 3 ? 1 : 0 }}>A story in {SCENE_COUNT_WORD} scenes</div>
          <h1 className="text-[clamp(3.2rem,11vw,9.5rem)] leading-[0.9]" style={{ opacity: phase >= 2 ? 1 : 0, filter: phase >= 2 ? "blur(0)" : "blur(18px)", transform: phase >= 2 ? "none" : "scaleY(.6) translateY(40px)", transition: "all 1.2s cubic-bezier(.22,1,.36,1)" }}>
            <Wordmark flash={phase >= 2} />
          </h1>
          <p className="mt-6 font-display text-[clamp(1rem,1.6vw,1.3rem)] text-paper/80 tracking-[-0.01em] transition-all duration-1000" style={{ opacity: phase >= 3 ? 1 : 0, transform: phase >= 3 ? "none" : "translateY(10px)" }}>
            {BRAND.tagline}
          </p>
          <div className="mt-8 transition-all duration-1000" style={{ opacity: phase >= 3 ? 1 : 0, transform: phase >= 3 ? "none" : "translateY(12px)" }}>
            <Btn onClick={enter}>Enter the story</Btn>
          </div>
          <p className="mt-5 text-[12px] text-ash transition-opacity duration-1000" style={{ opacity: phase >= 3 ? 0.8 : 0 }}>Click anywhere or press Enter · Sound is off, turn it on any time</p>
        </div>
        {phase < 3 && <button onClick={(e) => { e.stopPropagation(); setPhase(3); }} className="absolute bottom-6 right-6 link-quiet">Skip intro</button>}
      </div>
      <style>{`
        @keyframes dropFall { from { top: -60px; } to { top: ${floorY - 30}px; } }
        @keyframes dropRise { from { transform: translate(-50%,0); opacity: 1; } to { transform: translate(-50%,-55vh) scale(.6); opacity: 0; } }
        @keyframes ringOut { from { width: 30px; height: 8px; opacity: .9; } to { width: 120vw; height: 26vh; opacity: 0; } }
        .slash-flash { animation: slashFlash 1.4s .5s ease-out both; display: inline-block; }
        @keyframes slashFlash { 0% { text-shadow: none; } 25% { text-shadow: 0 0 30px #E0B15A, 0 0 80px #E0B15A; color: #fff3cf; } 100% { text-shadow: 0 0 0 transparent; } }
      `}</style>
    </div>
  );
}

/* ---------------- F01 The Thinker ---------------- */
export function Thinker({ scene, go, still }: SceneProps) {
  const vp = useViewport();
  const [dropping, setDropping] = useState(false);
  const palm = imagePoint(0.823, 0.39, vp.w, vp.h, scene.focus!, scene.focusMobile);
  const floor = imagePoint(0.823, 0.74, vp.w, vp.h, scene.focus!, scene.focusMobile);
  const size = Math.max(14, palm.s * 0.032);
  const drop = () => {
    if (dropping) return;
    setDropping(true);
    foley.play("plop");
    setTimeout(() => { ripple(floor.x, floor.y, 1.4); foley.play("ripple"); stage.wipeFrom = { x: floor.x, y: floor.y }; }, still ? 0 : 520);
    setTimeout(() => go("career-start"), still ? 80 : 1250);
  };
  return (
    <>
      <div className="pointer-events-none absolute inset-0">
        {/* hovering droplet over the open palm */}
        <div className="absolute" style={{ left: palm.x - size / 2, top: palm.y - size * 0.66,
          transition: "transform .52s cubic-bezier(.55,0,1,.45), opacity .3s", transform: dropping ? `translateY(${floor.y - palm.y}px)` : "none", opacity: dropping ? 0.0 : 1,
          transitionDelay: dropping ? "0s, .45s" : "0s" }}>
          <div style={{ animation: dropping ? undefined : "floaty 4s ease-in-out infinite" }}><Droplet size={size} /></div>
        </div>
        {/* the split into three orbs */}
        {dropping && ORBS.map((o, i) => (
          <span key={o.key} className="absolute rounded-full" style={{
            left: floor.x - 10, top: floor.y - 10, width: 20, height: 20,
            background: `radial-gradient(circle at 35% 35%, #fff 0 6%, ${o.glow} 30%, ${o.color} 70%)`,
            boxShadow: `0 0 24px ${o.glow}`,
            animation: `orbSplit${i} .8s .55s cubic-bezier(.22,1,.36,1) both`,
          }} />
        ))}
        <style>{`
          @keyframes orbSplit0 { from { transform: translate(0,0) scale(.2); opacity: 0; } to { transform: translate(-90px,-${vp.h * 0.35}px) scale(2.2); opacity: 1; } }
          @keyframes orbSplit1 { from { transform: translate(0,0) scale(.2); opacity: 0; } to { transform: translate(0,-${vp.h * 0.4}px) scale(2.2); opacity: 1; } }
          @keyframes orbSplit2 { from { transform: translate(0,0) scale(.2); opacity: 0; } to { transform: translate(90px,-${vp.h * 0.35}px) scale(2.2); opacity: 1; } }
        `}</style>
      </div>
      <SceneLayout scene={scene} headlineClass="max-w-[13ch]">
        <Lines lines={scene.lines} />
        <Actions><Btn onClick={drop}>Drop the thought</Btn></Actions>
      </SceneLayout>
    </>
  );
}

