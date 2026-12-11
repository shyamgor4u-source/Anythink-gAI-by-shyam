import { useEffect, useRef, useState } from "react";
import type { SceneProps } from "../App";
import { SceneLayout, Lines } from "../components/SceneLayout";
import { Btn, Actions } from "./ui";
import { HIRING_STEPS, ASSISTANT_STATES } from "../data/scenes";
import { ASSISTANT_NAME } from "../config/brand";
import { ripple } from "../lib/bus";
import { foley } from "../audio/foley";
import { stage } from "../stage/stageControl";

/* ---------------- F06 Assistant wakes (name from ASSISTANT_NAME) ---------------- */
export function AssistantWakes({ scene, go }: SceneProps) {
  const [s, setS] = useState(0);
  const [mode, setMode] = useState<"card" | "edit" | "cancelled">("card");
  const [draft, setDraft] = useState("Reply to Priya: confirming Tuesday's screening call at 11:00, with the role brief attached.");
  useEffect(() => { stage.wave = [0.08, 0.7, 0.35, 0.2][s]; }, [s]);
  useEffect(() => () => { stage.wave = 0; }, []);

  const tap = (e: React.MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    ripple(r.left + r.width / 2, r.top + r.height / 2, 0.9);
    foley.play("hud");
    setMode("card");
    setS((v) => (v + 1) % ASSISTANT_STATES.length);
  };
  const st = ASSISTANT_STATES[s];
  const ringSpeed = [40, 14, 3, 10][s];
  const glow = [0.25, 0.75, 1, 0.85][s];

  const orb = (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 md:gap-6">
      <button type="button" onClick={tap} aria-label={`${ASSISTANT_NAME} orb, state: ${st.k}. Tap for the next state.`}
        className="relative cursor-pointer rounded-full transition-transform duration-700" style={{ width: "min(46vh, 70vw, 420px)", aspectRatio: "1", transform: s === 3 && mode !== "cancelled" ? "translateY(-12%) scale(.82)" : "none" }}>
        <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
          <defs>
            <radialGradient id="ojcore" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity={0.9 * glow} />
              <stop offset="25%" stopColor="#7FD3E6" stopOpacity={0.75 * glow} />
              <stop offset="70%" stopColor="#7FD3E6" stopOpacity={0.08} />
              <stop offset="100%" stopColor="#7FD3E6" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="100" cy="100" r={s === 1 ? 92 : 80} fill="url(#ojcore)" style={{ transition: "r .8s" }}>
            <animate attributeName="opacity" values="0.7;1;0.7" dur={s === 0 ? "5s" : "1.6s"} repeatCount="indefinite" />
          </circle>
          {/* ring torus */}
          <circle cx="100" cy="100" r="44" fill="none" stroke="#bff2fb" strokeWidth={s === 0 ? 2 : 5} opacity={0.4 + glow * 0.6} style={{ transition: "all .6s", filter: "drop-shadow(0 0 8px #7FD3E6)" }} />
          <g style={{ transformOrigin: "100px 100px", animation: `spin ${ringSpeed}s linear infinite` }}>
            <circle cx="100" cy="100" r="60" fill="none" stroke="#7FD3E6" strokeWidth="0.8" strokeDasharray="2 5" opacity=".8" />
            <path d="M100 32 A68 68 0 0 1 168 100" fill="none" stroke="#7FD3E6" strokeWidth="1.4" opacity=".9" />
          </g>
          <g style={{ transformOrigin: "100px 100px", animation: `spinr ${ringSpeed * 1.6}s linear infinite` }}>
            <circle cx="100" cy="100" r="76" fill="none" stroke="#7FD3E6" strokeWidth="0.6" strokeDasharray="30 8 4 8" opacity=".6" />
            {Array.from({ length: 24 }, (_, i) => (
              <line key={i} x1="100" y1="12" x2="100" y2={i % 6 === 0 ? 20 : 16} stroke="#7FD3E6" strokeWidth="0.8" opacity=".7" transform={`rotate(${i * 15} 100 100)`} />
            ))}
          </g>
          {/* listening: radial voice bars */}
          {s === 1 && Array.from({ length: 48 }, (_, i) => (
            <line key={i} x1="100" y1="48" x2="100" y2="40" stroke="#dff8ff" strokeWidth="1.6" strokeLinecap="round" transform={`rotate(${i * 7.5} 100 100)`}>
              <animate attributeName="y2" values={`46;${34 - (i % 5) * 3};44`} dur={`${0.5 + (i % 7) * 0.09}s`} repeatCount="indefinite" />
            </line>
          ))}
          {/* thinking: orbiting particles */}
          {s === 2 && [0, 1, 2, 3, 4].map((i) => (
            <g key={i} style={{ transformOrigin: "100px 100px", animation: `spin ${1.2 + i * 0.35}s linear infinite` }}>
              <circle cx="100" cy={30 + i * 6} r="2.2" fill="#fff" style={{ filter: "drop-shadow(0 0 4px #7FD3E6)" }} />
            </g>
          ))}
        </svg>
      </button>
      <div className="text-center px-6 min-h-[48px] transition-opacity duration-500" aria-live="polite" style={{ opacity: s === 3 && mode !== "cancelled" ? 0 : 1 }}>
        <div className="flex items-center justify-center gap-1.5 mb-2" aria-hidden>
          {ASSISTANT_STATES.map((x, i) => <span key={x.k} className="h-[3px] rounded-full transition-all duration-500" style={{ width: i === s ? 22 : 8, background: i <= s ? "#7FD3E6" : "rgba(127,211,230,.25)" }} />)}
        </div>
        <div className="font-display text-[15px] md:text-[17px] text-paper">{mode === "cancelled" ? "Cancelled. Nothing was sent." : st.caption}</div>
        <div className="text-[12px] text-ash mt-1">Tap {s + 1} of 4 · tap the orb</div>
      </div>
      {/* approval card slides up from the liquid */}
      <div className="absolute inset-x-4 md:inset-x-auto bottom-2 md:bottom-6 md:w-[420px] md:left-1/2 md:-translate-x-1/2 transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)]"
        style={{ transform: `translateY(${s === 3 && mode !== "cancelled" ? 0 : 140}%)`, opacity: s === 3 && mode !== "cancelled" ? 1 : 0, pointerEvents: s === 3 && mode !== "cancelled" ? "auto" : "none" }}>
        <div className="glass rounded-2xl p-4 md:p-5 border-cyan/30" style={{ boxShadow: "0 0 40px rgba(127,211,230,.18), inset 0 1px 0 rgba(255,255,255,.12)" }}>
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-cyan"><span className="h-1.5 w-1.5 rounded-full bg-cyan shadow-[0_0_8px_#7FD3E6]" /> Needs your yes</div>
          {mode === "edit" ? (
            <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={2} aria-label="Edit the draft"
              className="mt-2 w-full resize-none rounded-lg bg-black/30 border border-white/10 p-2 text-[14px] text-paper outline-none focus:border-cyan/60 select-text" />
          ) : (
            <p className="mt-2 text-[14px] leading-snug text-paper/90">{draft}</p>
          )}
          <div className="mt-3 flex gap-2">
            <button type="button" className="btn btn-solid !h-9 !px-4 !text-[13px]" onClick={() => { foley.play("plop"); go("hiring"); }}><span className="drop" />Approve</button>
            <button type="button" className="btn btn-ghost !h-9 !px-4 !text-[13px]" onClick={() => { foley.play("click"); setMode(mode === "edit" ? "card" : "edit"); }}>{mode === "edit" ? "Done" : "Edit"}</button>
            <button type="button" className="btn btn-ghost !h-9 !px-4 !text-[13px]" onClick={() => { foley.play("click"); setMode("cancelled"); setTimeout(() => { setS(0); setMode("card"); }, 1400); }}>Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <SceneLayout scene={scene} stage={orb} headlineClass="max-w-[12ch]">
      <Lines lines={scene.lines} />
      <p className="text-[12.5px] text-ash">The assistant Shyam is building for himself, not a product for sale.</p>
    </SceneLayout>
  );
}

/* ---------------- F07 Hiring, with a co-pilot ---------------- */
type P = { x: number; y: number; tx: number; ty: number; fit: number; r: number; ph: number };
export function Hiring({ scene, go, still }: SceneProps) {
  const [step, setStep] = useState(0); // 0 = none yet, 1..4
  const stepRef = useRef(0);
  stepRef.current = step;
  const ref = useRef<HTMLCanvasElement>(null);
  const people = useRef<P[]>([]);
  const threadT = useRef(0);

  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, raf = 0;
    const size = () => { w = c.clientWidth; h = c.clientHeight; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size();
    window.addEventListener("resize", size);
    if (!people.current.length) {
      for (let i = 0; i < 72; i++) {
        const x = Math.random(), y = Math.random();
        people.current.push({ x: x * w, y: y * h, tx: x, ty: y, fit: Math.random(), r: 2 + Math.random() * 3.2, ph: Math.random() * 6 });
      }
    }
    const t0 = performance.now();
    const loop = () => {
      const t = (performance.now() - t0) / 1000;
      const S = stepRef.current;
      ctx.clearRect(0, 0, w, h);
      const role = { x: w * 0.72, y: h * 0.42 };
      const P = people.current;
      const sorted = [...P].sort((a, b) => b.fit - a.fit);
      const top = sorted.slice(0, 5);
      const benches = [{ x: w * 0.25, y: h * 0.8 }, { x: w * 0.5, y: h * 0.84 }, { x: w * 0.75, y: h * 0.8 }];
      P.forEach((p, idx) => {
        let gx = p.tx * w, gy = p.ty * h * 0.85 + h * 0.08;
        if (S >= 1) { gx = w * (0.08 + p.tx * 0.84); gy = h * (0.15 + p.ty * 0.7); }
        if (S >= 2) {
          // cluster by fit, not by label
          const band = p.fit > 0.75 ? 0 : p.fit > 0.4 ? 1 : 2;
          const cx = [w * 0.62, w * 0.36, w * 0.15][band], cy = [h * 0.42, h * 0.5, h * 0.6][band];
          const ang = idx * 2.39, rad = (band === 0 ? 0.11 : 0.14) * Math.min(w, h) * Math.sqrt((idx % 18) / 18 + 0.1);
          gx = cx + Math.cos(ang) * rad; gy = cy + Math.sin(ang) * rad;
        }
        const ti = top.indexOf(p);
        if (S >= 3 && ti >= 0) { const a = -Math.PI / 2 + (ti / 5) * Math.PI * 2; gx = role.x + Math.cos(a) * Math.min(w, h) * 0.16; gy = role.y + Math.sin(a) * Math.min(w, h) * 0.16; }
        if (S >= 4) {
          const bi = idx % 3, b = benches[bi];
          if (ti < 0 && p.fit > 0.4) { gx = b.x + ((idx * 7) % 9 - 4) * 9; gy = b.y - 30 - (Math.floor(idx / 3) % 4) * 9; }
        }
        p.x += (gx - p.x) * (still ? 1 : 0.05) + Math.sin(t * 0.8 + p.ph) * 0.25;
        p.y += (gy - p.y) * (still ? 1 : 0.05) + Math.cos(t * 0.7 + p.ph) * 0.25;
      });
      threadT.current = Math.min(1, threadT.current + 0.015);
      // gold threads
      if (S >= 3) {
        ctx.lineWidth = 1.2;
        top.forEach((p, i) => {
          const k = Math.max(0, Math.min(1, threadT.current * 1.6 - i * 0.12));
          const g = ctx.createLinearGradient(p.x, p.y, role.x, role.y);
          g.addColorStop(0, "rgba(224,177,90,.9)"); g.addColorStop(1, "rgba(224,177,90,.15)");
          ctx.strokeStyle = g; ctx.shadowColor = "#E0B15A"; ctx.shadowBlur = 8;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + (role.x - p.x) * k, p.y + (role.y - p.y) * k); ctx.stroke();
        });
        ctx.shadowBlur = 0;
      }
      if (S >= 4) {
        ctx.strokeStyle = "rgba(224,177,90,.35)"; ctx.lineWidth = 1;
        benches.forEach((b) => { ctx.beginPath(); ctx.moveTo(role.x, role.y); ctx.quadraticCurveTo((role.x + b.x) / 2, role.y + 40, b.x, b.y); ctx.stroke(); });
        ctx.fillStyle = "rgba(243,239,230,.55)"; ctx.font = "11px Inter, sans-serif"; ctx.textAlign = "center";
        ["Project A", "Project B", "Bench"].forEach((l, i) => ctx.fillText(l, benches[i].x, benches[i].y + 18));
      }
      // role shape
      if (S >= 3) {
        ctx.save(); ctx.translate(role.x, role.y); ctx.rotate(t * 0.2);
        ctx.strokeStyle = "#E0B15A"; ctx.lineWidth = 1.5; ctx.shadowColor = "#E0B15A"; ctx.shadowBlur = 16;
        ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 16); } ctx.closePath(); ctx.stroke();
        ctx.restore(); ctx.shadowBlur = 0;
        ctx.fillStyle = "rgba(243,239,230,.7)"; ctx.font = "11px Inter, sans-serif"; ctx.textAlign = "center"; ctx.fillText("Role", role.x, role.y + 34);
      }
      // droplets
      P.forEach((p) => {
        const isTop = S >= 3 && top.includes(p);
        const lit = S === 0 ? 0.35 : S === 1 ? 0.75 : 0.25 + p.fit * 0.75;
        const col = isTop ? "224,177,90" : "127,211,230";
        const g = ctx.createRadialGradient(p.x - p.r * 0.3, p.y - p.r * 0.3, 0, p.x, p.y, p.r * 2.4);
        g.addColorStop(0, `rgba(255,255,255,${lit})`); g.addColorStop(0.35, `rgba(${col},${lit * 0.9})`); g.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (isTop ? 3 : 2.4), 0, Math.PI * 2); ctx.fill();
      });
      // find: scanning ring
      if (S === 1) {
        const rr = ((t * 0.5) % 1) * Math.max(w, h) * 0.7;
        ctx.strokeStyle = `rgba(127,211,230,${0.35 * (1 - (t * 0.5) % 1)})`; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(w / 2, h / 2, rr, 0, Math.PI * 2); ctx.stroke();
      }
      if (!still) raf = requestAnimationFrame(loop);
    };
    loop();
    let stillTimer: ReturnType<typeof setInterval> | undefined;
    if (still) stillTimer = setInterval(loop, 250);
    return () => { cancelAnimationFrame(raf); clearInterval(stillTimer); window.removeEventListener("resize", size); };
  }, [still]);

  const pick = (i: number) => {
    threadT.current = 0;
    setStep(i + 1);
    foley.play(i === 2 ? "ripple" : "click");
  };

  return (
    <SceneLayout scene={scene} stage={<canvas ref={ref} className="absolute inset-0 h-full w-full" aria-label="Droplets, one per person, clustering by fit" role="img" />} headlineClass="max-w-[12ch]">
      <div><span className="status-pill">In development</span></div>
      <Lines lines={scene.lines} />
      <ol className="flex flex-wrap gap-2" aria-label="How it works">
        {HIRING_STEPS.map((k, i) => {
          const done = step > i, next = step === i;
          return (
            <li key={k}>
              <button type="button" onClick={() => pick(i)} aria-pressed={done}
                className={"h-9 rounded-full px-3.5 text-[13px] cursor-pointer border transition-all duration-500 flex items-center gap-2 " +
                  (done ? "border-gold/70 bg-gold/15 text-paper shadow-[0_0_14px_rgba(224,177,90,.25)]" : next ? "border-cyan/70 text-paper bg-cyan/10" : "border-white/15 text-ash hover:text-paper")}>
                <span className="font-display text-[11px] opacity-70">{i + 1}</span>{k}
              </button>
            </li>
          );
        })}
      </ol>
      <Actions>
        <Btn onClick={() => go("builder")}>Meet the builder</Btn>
        <Btn variant="ghost" onClick={() => go("crossroads")} sound="click">Choose another thought</Btn>
      </Actions>
    </SceneLayout>
  );
}
