import { useCallback, useEffect, useRef, useState } from "react";
import type { SceneProps } from "../App";
import { SceneLayout, Lines } from "../components/SceneLayout";
import { Wordmark } from "../components/Wordmark";
import { Btn, Actions, Droplet } from "./ui";
import { BRAND } from "../config/brand";
import { ORBS, ORB_BRANCH, type SceneId } from "../data/scenes";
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
          <div className="eyebrow mb-5 transition-opacity duration-1000" style={{ opacity: phase >= 3 ? 1 : 0 }}>A story in thirteen scenes</div>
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
    setTimeout(() => go("crossroads"), still ? 80 : 1250);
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

/* ---------------- F02 Three thoughts ---------------- */
export function Crossroads({ scene, go, visited, still }: SceneProps) {
  const vp = useViewport();
  const [hover, setHover] = useState<string | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => { stage.tint = null; stage.drain = 0; clearTimeout(timer.current); }, []);

  const pts = ORBS.map((o) => imagePoint(o.uv[0], o.uv[1], vp.w, vp.h, scene.focus!, scene.focusMobile));
  const d = Math.max(54, pts[0].s * 0.155);

  const enter = (key: string | null) => {
    setHover(key);
    const o = ORBS.find((x) => x.key === key);
    stage.tint = o ? o.color : null;
    stage.drain = 0;
    if (o) foley.play("swell", 0.7);
  };
  const choose = (key: string, to: SceneId, i: number) => {
    if (chosen) return;
    setChosen(key);
    stage.wipeFrom = { x: pts[i].x, y: pts[i].y };
    ripple(pts[i].x, pts[i].y, 1.6);
    foley.play("plop");
    timer.current = window.setTimeout(() => go(to), still ? 60 : 650);
  };
  const isVisited = (key: string) => ORB_BRANCH[key].some((id) => visited.has(id));

  return (
    <>
      <div className="absolute inset-0 pointer-events-none">
        {ORBS.map((o, i) => {
          const p = pts[i];
          const active = hover === o.key || chosen === o.key;
          const dim = (hover && hover !== o.key) || (chosen && chosen !== o.key);
          return (
            <div key={o.key} className="absolute" style={{ left: p.x, top: p.y, transform: "translate(-50%,-50%)", zIndex: active ? 3 : 2 }}>
              <button type="button" aria-label={`${o.label}: ${o.sub}`}
                onPointerEnter={() => enter(o.key)} onPointerLeave={() => enter(null)} onFocus={() => enter(o.key)} onBlur={() => enter(null)}
                onClick={() => choose(o.key, o.to, i)}
                className="pointer-events-auto relative block cursor-pointer rounded-full"
                style={{ width: d, height: d, transition: "transform .6s cubic-bezier(.22,1,.36,1), filter .6s",
                  transform: chosen === o.key ? "scale(30)" : active ? "scale(1.28)" : "scale(1)",
                  filter: dim ? "grayscale(1) brightness(.55)" : "none", opacity: chosen && chosen !== o.key ? 0 : 1 }}>
                <Orb kind={o.key} color={o.color} glow={o.glow} active={active} />
                {isVisited(o.key) && <span className="absolute -inset-[5px] rounded-full border border-gold/90 shadow-[0_0_10px_rgba(224,177,90,.6)]" aria-hidden />}
              </button>
              {/* reflection in the floor */}
              <span aria-hidden className="absolute left-1/2 -translate-x-1/2 rounded-full blur-md" style={{ top: d * 0.9, width: d * 0.8, height: d * 0.35, background: o.glow, opacity: dim ? 0.05 : active ? 0.45 : 0.22, transition: "opacity .6s" }} />
              <span className="max-md:hidden absolute left-1/2 -translate-x-1/2 text-center font-display text-[11px] md:text-[12px] leading-tight tracking-[0.02em] transition-all duration-500"
                style={{ top: d * (active ? 0.9 : 0.72) + 12, width: Math.max(86, d * 1.5), color: active ? "#F3EFE6" : "rgba(243,239,230,.6)", opacity: chosen ? 0 : 1 }}>
                {o.label}
              </span>
            </div>
          );
        })}
      </div>
      <SceneLayout scene={scene} headlineClass="max-w-[15ch]">
        <ul className="flex flex-col gap-1.5 max-w-[30rem]">
          {ORBS.map((o, i) => (
            <li key={o.key}>
              <button type="button" onPointerEnter={() => enter(o.key)} onPointerLeave={() => enter(null)} onClick={() => choose(o.key, o.to, i)}
                className="group flex w-full items-center gap-3 rounded-xl px-2 py-1.5 md:py-2 -mx-2 text-left cursor-pointer transition-colors hover:bg-white/[0.04]">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: o.color, boxShadow: `0 0 10px ${o.glow}`, outline: isVisited(o.key) ? "1px solid #E0B15A" : "none", outlineOffset: 3 }} />
                <span className="flex-1">
                  <span className="block font-display text-[15px] md:text-[17px] text-paper">{o.label}</span>
                  <span className="block text-[12.5px] md:text-[13px] text-ash">{o.sub}</span>
                </span>
                <span className="text-ash group-hover:text-paper transition-transform group-hover:translate-x-1" aria-hidden>→</span>
              </button>
            </li>
          ))}
        </ul>
        <div><button type="button" className="link-quiet" onClick={() => { foley.play("click"); go("builder"); }}>Skip to the person behind it</button></div>
      </SceneLayout>
    </>
  );
}

function Orb({ kind, color, glow, active }: { kind: string; color: string; glow: string; active: boolean }) {
  return (
    <span className="absolute inset-0 overflow-hidden" style={{
      borderRadius: "50%", animation: "wobble 6s ease-in-out infinite",
      background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,.85) 0 4%, transparent 14%), radial-gradient(circle at 50% 55%, ${glow}cc, ${color} 55%, #0a0505 100%)`,
      boxShadow: `0 0 ${active ? 60 : 30}px ${active ? 12 : 4}px ${glow}66, inset 0 -8px 20px rgba(0,0,0,.5), inset 0 4px 14px rgba(255,255,255,.25)`,
      transition: "box-shadow .6s",
    }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full opacity-80 mix-blend-screen" aria-hidden>
        {kind === "red" && (
          <g style={{ transformOrigin: "50px 50px", animation: "spin 9s linear infinite" }}>
            <path d="M18 60 C 35 20, 55 85, 82 38" stroke="#ffd0c8" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".7" />
            <path d="M22 70 C 40 35, 60 90, 80 52" stroke="#ff7a6a" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".8" />
          </g>
        )}
        {kind === "cyan" && (
          <g fill="none" stroke="#e6fbff" strokeWidth="1.2">
            <circle cx="50" cy="50" r="30" strokeDasharray="4 3" style={{ transformOrigin: "50px 50px", animation: "spin 8s linear infinite" }} />
            <circle cx="50" cy="50" r="20" opacity=".8" style={{ transformOrigin: "50px 50px", animation: "spinr 5s linear infinite" }} strokeDasharray="20 6" />
            <ellipse cx="50" cy="50" rx="36" ry="12" opacity=".6" style={{ transformOrigin: "50px 50px", animation: "spin 12s linear infinite" }} />
            <circle cx="50" cy="50" r="4" fill="#fff" />
          </g>
        )}
        {kind === "gold" && (
          <g fill="none" stroke="#fff3cf" strokeWidth="1.4" style={{ transformOrigin: "50px 50px", animation: "spin 14s linear infinite" }}>
            <polygon points="50,24 72,62 28,62" />
            <rect x="38" y="38" width="24" height="24" transform="rotate(20 50 50)" opacity=".7" />
            <circle cx="50" cy="50" r="7" fill="#fff3cf" opacity=".9" />
          </g>
        )}
      </svg>
      <style>{"@keyframes wobble{0%,100%{border-radius:50% 50% 50% 50%/50% 50% 50% 50%}33%{border-radius:53% 47% 51% 49%/47% 53% 47% 53%}66%{border-radius:48% 52% 47% 53%/53% 48% 52% 47%}}"}</style>
    </span>
  );
}

