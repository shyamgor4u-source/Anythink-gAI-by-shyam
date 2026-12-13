import { useEffect, useRef, useState } from "react";
import type { SceneProps } from "../App";
import { SceneLayout, Lines } from "../components/SceneLayout";
import { Btn, Actions } from "./ui";
import { PROJECTS, STUDIO_PANES, VFX_STILLS } from "../data/scenes";
import { ripple } from "../lib/bus";
import { foley } from "../audio/foley";
import { stage } from "../stage/stageControl";

/* ---------------- F09 The Creative Intelligence Platform ---------------- */
export function CreativeIntelligence({ scene, go }: SceneProps) {
  const [hot, setHot] = useState(false);
  const [held, setHeld] = useState(false);
  const lit = hot || held;
  useEffect(() => { stage.boost = lit ? 1 : 0.2; }, [lit]);
  useEffect(() => () => { stage.boost = 0; }, []);

  const core = (
    <div className="absolute inset-0 flex items-center justify-center">
      {/* liquid gold gathering toward the core */}
      <div aria-hidden className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 26 }, (_, i) => {
          const a = (i / 26) * Math.PI * 2, d = 38 + (i % 5) * 7;
          return <span key={i} className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full bg-gold shadow-[0_0_8px_#E0B15A]"
            style={{ ["--fx" as string]: `${Math.cos(a) * d}vmin`, ["--fy" as string]: `${Math.sin(a) * d * 0.6}vmin`, animation: `gather ${7 + (i % 4)}s ${-i * 0.5}s ease-in infinite` }} />;
        })}
      </div>
      <button type="button" aria-label="The business brain. Coming later." aria-pressed={held}
        onPointerEnter={() => { setHot(true); foley.play("swell", 0.5); }} onPointerLeave={() => setHot(false)}
        onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); ripple(r.left + r.width / 2, r.top + r.height / 2, 1.2); foley.play("ripple"); setHeld((h) => !h); }}
        className="relative cursor-pointer rounded-full" style={{ width: "min(40vh, 62vw, 380px)", aspectRatio: "1" }}>
        <span aria-hidden className="absolute -inset-[30%] rounded-full transition-opacity duration-700" style={{ background: "radial-gradient(circle, rgba(240,184,80,.45), rgba(224,177,90,.08) 45%, transparent 70%)", opacity: lit ? 1 : 0.55, animation: "corePulse 4.5s ease-in-out infinite" }} />
        <span aria-hidden className="absolute inset-[14%] rounded-[46%_54%_50%_50%/52%_48%_52%_48%] transition-all duration-700" style={{
          background: "radial-gradient(circle at 42% 38%, #fff4d6 0 6%, #f2c56c 26%, #b9822a 58%, #3a2408 100%)",
          boxShadow: `0 0 ${lit ? 120 : 60}px ${lit ? 30 : 10}px rgba(240,184,80,${lit ? 0.55 : 0.3}), inset -10px -14px 30px rgba(0,0,0,.45)`,
          filter: lit ? "brightness(1.25)" : "brightness(.9)", animation: "wobble 9s ease-in-out infinite",
        }} />
        {/* brain-like folds */}
        <svg viewBox="0 0 100 100" className="absolute inset-[14%] h-[72%] w-[72%] mix-blend-overlay opacity-80" aria-hidden>
          <g fill="none" stroke="#fff3d0" strokeWidth="1.1" strokeLinecap="round">
            <path d="M50 14 C 50 30, 50 70, 50 86" opacity=".5" />
            <path d="M22 40 C 30 30, 40 34, 44 26 M20 56 C 30 48, 40 58, 46 48 M26 72 C 34 64, 42 72, 46 64" />
            <path d="M78 40 C 70 30, 60 34, 56 26 M80 56 C 70 48, 60 58, 54 48 M74 72 C 66 64, 58 72, 54 64" />
            <path d="M30 30 C 34 22, 42 20, 48 22 M70 30 C 66 22, 58 20, 52 22" opacity=".7" />
          </g>
        </svg>
        <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-center transition-all duration-700" style={{ top: "102%" }}>
          <span className="block font-display text-[13px] md:text-[14px] tracking-[0.18em] uppercase" style={{ color: lit ? "#F5D08A" : "rgba(243,239,230,.75)", textShadow: lit ? "0 0 16px rgba(224,177,90,.8)" : "none" }}>The business brain · Coming later</span>
          <span className="block text-[12px] text-ash mt-1 transition-opacity duration-500" style={{ opacity: lit ? 1 : 0 }}>Still in discovery.</span>
        </span>
      </button>
      <style>{"@keyframes corePulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}} @keyframes gather{0%{transform:translate(var(--fx),var(--fy));opacity:0}20%{opacity:.9}100%{transform:translate(0,0) scale(.3);opacity:0}}"}</style>
    </div>
  );

  return (
    <SceneLayout scene={scene} stage={core} headlineClass="max-w-[13ch]">
      <Lines lines={scene.lines} />
      <Actions><Btn onClick={() => go("studio")} sound="pour">Next: 3 of 3</Btn></Actions>
    </SceneLayout>
  );
}

/* ---------------- F10 Video & image generation: the director's studio ---------------- */
type PaneK = (typeof STUDIO_PANES)[number]["k"];
export function Studio({ scene, go, still }: SceneProps) {
  const [mode, setMode] = useState<"reel" | "studio">("reel");
  const [pane, setPane] = useState<PaneK>("prompt");
  const [nonce, setNonce] = useState(0);
  const choose = (k: PaneK, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    ripple(r.left + r.width / 2, r.top + r.height / 2, 1);
    foley.play("click");
    setPane(k); setNonce((n) => n + 1);
  };
  const tray: Record<PaneK, string[]> = {
    prompt: ["lantern_lake_v1.mp4 · 6s", "Credit cost shown · confirm to submit"],
    media: ["your_frame.jpg · private", "Starting point set"],
    storyboard: ["storyboard_6_frames", "Stills ready to review"],
    director: ["director_brief.txt", "Feedback applied: slower push-in"],
  };

  const panes = (
    <>
      {/* preview stage */}
      <div key={nonce} className="glass relative mx-auto w-full max-w-[720px] aspect-[16/9] max-md:aspect-[16/8] rounded-[22px] overflow-hidden scene-enter">
        <Preview k={pane} />
        <span className="absolute left-3 top-3 text-[10.5px] uppercase tracking-[0.16em] text-ash">Preview · {STUDIO_PANES.find((p) => p.k === pane)!.title}</span>
      </div>
      {/* the four liquid-glass panes */}
      <div className="mx-auto grid w-full max-w-[720px] grid-cols-2 md:grid-cols-4 gap-2 md:gap-2.5" role="tablist" aria-label="Studio panes">
        {STUDIO_PANES.map((p) => (
          <button key={p.k} type="button" role="tab" aria-selected={pane === p.k} onClick={(e) => choose(p.k, e.currentTarget)}
            className={"glass rounded-2xl px-3 py-2.5 md:py-3 text-left cursor-pointer transition-all duration-500 hover:-translate-y-0.5 " + (pane === p.k ? "!border-gold/70 shadow-[0_0_24px_rgba(224,177,90,.25)]" : "")}>
            <span className={"block font-display text-[13px] md:text-[14px] leading-tight " + (pane === p.k ? "text-[#F5D08A]" : "text-paper")}>{p.title}</span>
            <span className="hidden md:block text-[11px] leading-snug text-ash mt-1">{p.note}</span>
          </button>
        ))}
      </div>
      {/* low review-and-download tray */}
      <div className="glass mx-auto flex w-full max-w-[720px] items-center gap-3 rounded-full px-4 h-11 text-[12px]">
        <span className="h-1.5 w-1.5 rounded-full bg-gold shadow-[0_0_8px_#E0B15A]" />
        <span key={"t" + nonce} className="flex-1 truncate text-paper/85 rise">{tray[pane][0]} <span className="text-ash max-sm:hidden">· {tray[pane][1]}</span></span>
        <span className="text-ash">Review</span>
        <span className="rounded-full border border-white/15 px-2.5 py-1 text-paper/80">Download</span>
      </div>
    </>
  );

  const studio = (
    <div className="absolute inset-0 flex flex-col justify-center gap-2.5 md:gap-4 px-4 md:pl-[2vw] md:pr-[4vw]">
      <div className="mx-auto flex w-full max-w-[720px] items-center justify-between gap-3">
        <div role="tablist" aria-label="Studio view" className="glass inline-flex rounded-full p-1">
          {([["reel", "The reel"], ["studio", "The studio"]] as const).map(([k, l]) => (
            <button key={k} type="button" role="tab" aria-selected={mode === k} onClick={() => { foley.play("click"); setMode(k); }}
              className={"h-7 rounded-full px-3.5 text-[11px] uppercase tracking-[0.14em] cursor-pointer transition-colors duration-300 " + (mode === k ? "bg-paper text-night" : "text-ash hover:text-paper")}>{l}</button>
          ))}
        </div>
        <span className="text-[10.5px] uppercase tracking-[0.16em] text-ash max-sm:hidden">{mode === "reel" ? "Movie scene · VFX · AI-generated" : "Prompt → director's cut"}</span>
      </div>
      {mode === "reel" ? <Reel still={still} /> : panes}
    </div>
  );

  return (
    <SceneLayout scene={scene} stage={studio} headlineClass="max-w-[13ch]" stageClass="md:col-span-1">
      <div className="max-md:hidden"><span className="status-pill">Getting ready for Pilot</span></div>
      <div className="flex flex-col gap-2.5 max-w-[34rem]">
        <p className="lede">{scene.lines[0]}</p>
        <p className="lede max-md:hidden">{scene.lines[1]}</p>
      </div>
      <p className="text-[12px] leading-relaxed text-ash max-w-[32rem] max-md:hidden">Also in the plan: extend, edit or remake an output. Lipsync, voice, transcript and effects, offered as they're validated.</p>
      <Actions><Btn onClick={() => go("friday")} sound="pour">Meet Friday</Btn><Btn variant="ghost" onClick={() => go("contact")} sound="click">Build with us</Btn></Actions>
    </SceneLayout>
  );
}

const pad2 = (n: number) => String(n).padStart(2, "0");
const TAKE_MS = 4800;

/** F10 reel: AI-generated movie stills of Shyam, framed like film takes. Click / Enter / arrows cycle with a crossfade. */
function Reel({ still }: { still: boolean }) {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(!still);
  const tc = useRef<HTMLSpanElement>(null);
  const n = VFX_STILLS.length;
  const v = VFX_STILLS[i];
  const pick = (j: number, el?: HTMLElement) => {
    setAuto(false);
    setI(((j % n) + n) % n);
    foley.play("click");
    if (el) { const r = el.getBoundingClientRect(); ripple(r.left + r.width / 2, r.top + r.height / 2, 0.8); }
  };
  useEffect(() => { if (!auto) return; const t = setTimeout(() => setI((x) => (x + 1) % n), TAKE_MS); return () => clearTimeout(t); }, [auto, i, n]);
  useEffect(() => { const s = VFX_STILLS[i]; stage.still = s.portrait ? null : s.src; }, [i]);
  useEffect(() => () => { stage.still = null; }, []);
  useEffect(() => {
    if (tc.current) tc.current.textContent = "01:0" + (i + 1) + ":00:00";
    if (still) return;
    let raf = 0; const t0 = performance.now();
    const loop = (t: number) => {
      const f = Math.floor((t - t0) / (1000 / 24));
      if (tc.current) tc.current.textContent = `01:0${i + 1}:${pad2(Math.floor(f / 24) % 60)}:${pad2(f % 24)}`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [still, i]);

  return (
    <>
      <div className="relative mx-auto w-full max-w-[720px] aspect-[16/9] rounded-[18px] overflow-hidden bg-black shadow-[0_0_0_1px_rgba(224,177,90,.3),0_30px_80px_rgba(0,0,0,.65)]">
        {VFX_STILLS.map((s, j) => (
          <div key={s.k} className="absolute inset-0" style={{ opacity: j === i ? 1 : 0, transition: still ? "none" : "opacity .9s ease" }} aria-hidden={j !== i || undefined}>
            {s.portrait && <img src={s.src} alt="" className="absolute inset-0 h-full w-full object-cover scale-110 blur-2xl opacity-40" />}
            <img src={s.src} alt={j === i ? s.alt : ""} draggable={false} className={"absolute inset-0 h-full w-full " + (s.portrait ? "object-contain" : "object-cover")}
              style={{ objectPosition: s.pos, transform: !still && j === i ? "scale(1.07)" : "scale(1)", transition: still ? "none" : "transform 6.5s linear" }} />
          </div>
        ))}
        <span aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse 80% 75% at 50% 50%, transparent 55%, rgba(0,0,0,.55) 100%)" }} />
        {/* letterbox bars + slate labels */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[11%] bg-black flex items-center justify-between px-3 md:px-4 text-[9.5px] md:text-[10.5px] uppercase tracking-[0.18em] text-paper/80 font-display">
          <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[#ff3b30]" style={{ animation: still ? undefined : "pulse 1.4s ease-in-out infinite" }} />Rec · {v.take}</span>
          <span className="text-[#F5D08A]">AI-generated still</span>
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[11%] bg-black flex items-center justify-between px-3 md:px-4 text-[9.5px] md:text-[10.5px] uppercase tracking-[0.18em] font-display">
          <span key={v.k} className="text-[#F5D08A] rise">{v.take} · {v.cap}<span className="text-ash max-sm:hidden"> · {v.note}</span></span>
          <span ref={tc} className="tabular-nums text-paper/70">01:01:00:00</span>
        </div>
        <button type="button" className="absolute inset-0 z-[2] cursor-pointer rounded-[18px] outline-none focus-visible:shadow-[inset_0_0_0_2px_#E0B15A]"
          aria-label={`Next take. Now showing ${v.take}, ${v.cap}`}
          onClick={(e) => pick(i + 1, e.currentTarget)}
          onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); e.stopPropagation(); pick(i + (e.key === "ArrowRight" ? 1 : -1), e.currentTarget); } }} />
      </div>
      <p className="mx-auto w-full max-w-[720px] text-[12px] md:text-[13px] text-paper/80"><span className="text-[#F5D08A]">Me, four outfits, one building.</span> Every frame AI-generated.</p>
      <ul className="mx-auto grid w-full max-w-[720px] grid-cols-4 gap-2" aria-label="Takes">
        {VFX_STILLS.map((s, j) => (
          <li key={s.k}>
            <button type="button" aria-pressed={j === i} aria-label={`${s.take} · ${s.cap}`} onClick={(e) => pick(j, e.currentTarget)}
              className={"relative block w-full aspect-[16/9] max-md:aspect-[16/8] overflow-hidden rounded-xl border cursor-pointer transition-all duration-500 " + (j === i ? "border-gold/80 shadow-[0_0_18px_rgba(224,177,90,.35)]" : "border-white/12 opacity-55 hover:opacity-100")}>
              <img src={s.src} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: s.portrait ? "50% 28%" : "50% 30%" }} />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent px-2 pb-1 pt-3 text-left text-[9.5px] md:text-[10.5px] uppercase tracking-[0.12em] text-paper">{pad2(j + 1)}<span className="max-sm:hidden"> · {s.cap}</span></span>
              {j === i && auto && <span key={"p" + i} aria-hidden className="absolute left-0 top-0 h-[2px] bg-gold" style={{ animation: `reelProgress ${TAKE_MS}ms linear forwards` }} />}
            </button>
          </li>
        ))}
      </ul>
      <style>{"@keyframes reelProgress{from{width:0}to{width:100%}}"}</style>
    </>
  );
}

function Preview({ k }: { k: PaneK }) {
  const [typed, setTyped] = useState(0);
  const prompt = "A paper lantern drifts across a monsoon lake at dusk.";
  useEffect(() => {
    if (k !== "prompt") return;
    let i = 0; const id = setInterval(() => { i++; setTyped(i); if (i >= prompt.length) clearInterval(id); }, 28);
    return () => clearInterval(id);
  }, [k]);
  if (k === "prompt") {
    const done = typed >= prompt.length;
    return (
      <div className="absolute inset-0">
        <div className="absolute inset-0 transition-opacity duration-1000" style={{ opacity: done ? 1 : 0, background: "radial-gradient(60% 50% at 50% 100%, rgba(224,177,90,.25), transparent), linear-gradient(180deg,#0d0a07,#1a120a)" }}>
          <span className="absolute h-3 w-3 rounded-full bg-[#ffcf7a] shadow-[0_0_24px_8px_rgba(255,190,90,.6)]" style={{ top: "52%", animation: done ? "lantern 6s linear infinite" : undefined }} />
          <span className="absolute inset-x-0 top-[62%] h-px bg-gold/30" />
        </div>
        <div className="absolute left-4 right-4 bottom-4 flex flex-wrap items-end justify-between gap-2">
          <p className="font-display text-[13px] md:text-[15px] text-paper max-w-[70%]">“{prompt.slice(0, typed)}<span className="opacity-60">|</span>”</p>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="rounded-full border border-white/15 px-2 py-1 text-ash">Model: your choice</span>
            <span className="rounded-full border border-gold/40 px-2 py-1 text-[#F5D08A]">Credit cost shown before submit</span>
            <span className="relative rounded-full bg-paper px-2.5 py-1 text-night font-medium">Submit{done && <span className="absolute inset-0 rounded-full border border-gold" style={{ animation: "pulseRing 1.6s ease-out infinite" }} />}</span>
          </div>
        </div>
        <style>{"@keyframes lantern{from{left:-4%}to{left:104%}} @keyframes pulseRing{from{transform:scale(1);opacity:.9}to{transform:scale(1.6);opacity:0}}"}</style>
      </div>
    );
  }
  if (k === "media") {
    return (
      <div className="absolute inset-0 flex items-center justify-center gap-4 p-4">
        <img src={`${import.meta.env.BASE_URL}images/f02-crossroads.jpg`} alt="Your own frame, used as the starting point" className="h-[78%] aspect-video object-cover rounded-xl border border-white/15" style={{ animation: "slideIn .9s cubic-bezier(.22,1,.36,1) both" }} />
        <div className="max-md:hidden text-[12px] text-ash max-w-[10rem] leading-snug" style={{ animation: "slideIn .9s .2s cubic-bezier(.22,1,.36,1) both" }}>
          <span className="block text-paper font-display text-[14px] mb-1">Your frame, in.</span>An image or frame of your own becomes the starting point. Private to your account.
        </div>
        <style>{"@keyframes slideIn{from{transform:translateX(40px);opacity:0}to{transform:none;opacity:1}}"}</style>
      </div>
    );
  }
  if (k === "storyboard") {
    return (
      <div className="absolute inset-0 grid grid-cols-3 grid-rows-2 gap-2 p-4 pt-9">
        {Array.from({ length: 6 }, (_, i) => (
          <svg key={i} viewBox="0 0 160 90" className="h-full w-full rounded-lg border border-gold/25 bg-black/30" aria-hidden>
            <g fill="none" stroke="#E0B15A" strokeWidth="1.2" strokeLinecap="round" style={{ strokeDasharray: 400, strokeDashoffset: 400, animation: `sketch 1.4s ${i * 0.18}s ease forwards` }}>
              <path d={["M10 70 L150 70 M40 70 L60 40 L80 70 M110 30 a8 8 0 1 0 0.1 0", "M20 60 Q80 20 140 60 M70 45 l10 -15 l10 15", "M15 75 L145 75 M60 75 L60 35 L100 35 L100 75", "M30 65 C50 30 110 30 130 65 M80 20 L80 40", "M10 50 L150 50 M50 50 a12 12 0 1 1 0.1 0", "M25 70 L80 25 L135 70 Z"][i]} />
            </g>
            <text x="8" y="14" fill="#A39C91" fontSize="9" fontFamily="Inter">{String(i + 1).padStart(2, "0")}</text>
          </svg>
        ))}
        <style>{"@keyframes sketch{to{stroke-dashoffset:0}}"}</style>
      </div>
    );
  }
  return (
    <div className="absolute inset-0 grid md:grid-cols-[1.2fr_1fr] gap-3 p-4 pt-9">
      <div className="rounded-xl border border-white/10 bg-black/30 p-3 font-display text-[12px] md:text-[13px] leading-relaxed text-paper/85">
        {["Brief · from your prompts and feedback", "Tone: hushed, warm, monsoon dusk.", "Shot 1: wide on the lake, lantern enters left.", "Shot 2: slow push-in as the rain thickens.", "Feedback applied: slower push-in."].map((l, i) => (
          <div key={l} className={i === 0 ? "text-[#F5D08A] mb-1" : ""} style={{ animation: `rise .6s ${i * 0.25}s cubic-bezier(.22,1,.36,1) both` }}>{l}</div>
        ))}
      </div>
      <div className="max-md:hidden flex flex-col gap-2 text-[12px]">
        <span className="text-ash uppercase tracking-[0.14em] text-[10px]">On the finished clip</span>
        <div className="flex gap-1.5">{["Extend", "Edit", "Remake"].map((g) => <span key={g} className="rounded-full border border-gold/40 px-2.5 py-1 text-[#F5D08A]">{g}</span>)}</div>
        <span className="text-ash uppercase tracking-[0.14em] text-[10px] mt-2">As they're validated</span>
        <div className="flex flex-wrap gap-1.5">{["Lipsync", "Voice", "Transcript", "Effects"].map((g) => <span key={g} className="rounded-full border border-white/10 px-2.5 py-1 text-ash/80">{g}</span>)}</div>
      </div>
    </div>
  );
}

/* ---------------- F05 Small projects ---------------- */
export function Projects({ scene, go }: SceneProps) {
  const [filled, setFilled] = useState<string[]>([]);
  const [last, setLast] = useState<string | null>(null);
  useEffect(() => { stage.boost = Math.min(1, filled.length / 6 + 0.1); }, [filled]);
  useEffect(() => () => { stage.boost = 0; }, []);
  const pour = (k: string, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    ripple(r.left + r.width / 2, r.top + r.height / 2, 1.1);
    foley.play("pour");
    setFilled((f) => (f.includes(k) ? f : [...f, k]));
    setLast(k);
  };
  const lastS = PROJECTS.find((s) => s.k === last);

  const moulds = (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 md:gap-5 px-4 md:pr-[4vw]">
      <ul className="grid w-full max-w-[760px] grid-cols-3 gap-2.5 md:gap-4">
        {PROJECTS.map((s, i) => {
          const on = filled.includes(s.k);
          return (
            <li key={s.k} className="rise" style={{ animationDelay: `${0.1 + i * 0.08}s` }}>
              <button type="button" aria-pressed={on} onClick={(e) => pour(s.k, e.currentTarget)} aria-label={`${s.title}. ${s.line}`}
                className={"glass group relative block w-full aspect-[1/1] max-md:aspect-[1/1.05] rounded-[26px] overflow-hidden cursor-pointer transition-all duration-500 hover:-translate-y-0.5 " + (last === s.k ? "!border-gold/70" : "")}>
                {/* the pour */}
                <span aria-hidden className="absolute inset-x-0 bottom-0 transition-[height] duration-[1100ms] ease-[cubic-bezier(.22,1,.36,1)]"
                  style={{ height: on ? "100%" : "0%", background: "linear-gradient(180deg, rgba(245,208,138,.25), rgba(224,177,90,.12) 40%, rgba(120,80,20,.25))" }}>
                  <span className="absolute -top-2 left-0 right-0 h-4 rounded-[50%] bg-[rgba(245,208,138,.35)] blur-[2px]" />
                </span>
                <span className="absolute inset-0 flex items-center justify-center">
                  <Shape kind={s.shape} on={on} />
                </span>
                <span className="absolute inset-x-0 bottom-2 md:bottom-3 text-center font-display text-[12px] md:text-[14px] text-paper px-1">{s.title}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="min-h-[2.8em] max-w-[560px] text-center text-[13px] md:text-[15px] leading-snug text-paper/85" aria-live="polite">
        {lastS ? <span key={lastS.k} className="rise inline-block"><span className="text-[#F5D08A] font-display">{lastS.title}:</span> {lastS.line}</span> : <span className="text-ash">Click a mould to pour it.</span>}
      </p>
    </div>
  );

  return (
    <SceneLayout scene={scene} stage={moulds} headlineClass="max-w-[11ch]">
      <Lines lines={scene.lines} />
      <Actions>
        <Btn onClick={() => go("parallel-us")} sound="pour">Next: a love story</Btn>
        <Btn variant="ghost" onClick={() => go("contact")} sound="click">Have one built</Btn>
      </Actions>
    </SceneLayout>
  );
}

function Shape({ kind, on }: { kind: string; on: boolean }) {
  const stroke = on ? "#F5D08A" : "rgba(243,239,230,.35)";
  const fill = on ? "url(#goldfill)" : "none";
  const common = { stroke, strokeWidth: 1.6, fill, style: { transition: "all .9s cubic-bezier(.22,1,.36,1) .35s" } as React.CSSProperties, strokeDasharray: on ? "0" : "4 4" };
  return (
    <svg viewBox="0 0 64 64" className="w-[44%] h-[44%] -mt-3 transition-transform duration-700" style={{ transform: on ? "scale(1.08)" : "scale(1)", filter: on ? "drop-shadow(0 0 12px rgba(224,177,90,.6))" : "none" }} aria-hidden>
      <defs>
        <linearGradient id="goldfill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff1c8" /><stop offset=".45" stopColor="#E0B15A" /><stop offset="1" stopColor="#7a4e12" /></linearGradient>
      </defs>
      {kind === "survey" && <g {...common}><rect x="14" y="8" width="36" height="48" rx="4" /><rect x="20" y="18" width="6" height="6" rx="1" fill="none" /><line x1="30" y1="21" x2="44" y2="21" /><rect x="20" y="30" width="6" height="6" rx="1" fill="none" /><line x1="30" y1="33" x2="44" y2="33" /><rect x="20" y="42" width="6" height="6" rx="1" fill="none" /><line x1="30" y1="45" x2="40" y2="45" /></g>}
      {kind === "reconcile" && <g {...common}><rect x="6" y="12" width="20" height="40" rx="4" /><rect x="38" y="12" width="20" height="40" rx="4" /><path d="M27 26 L37 26 M33 22 L37 26 L33 30 M37 38 L27 38 M31 34 L27 38 L31 42" fill="none" /></g>}
      {kind === "people" && <g {...common}><circle cx="20" cy="22" r="7" /><circle cx="44" cy="22" r="7" /><path d="M8 50 C 8 38, 32 38, 32 50 Z M32 50 C 32 38, 56 38, 56 50 Z" /></g>}
      {kind === "chain" && <g {...common}><rect x="6" y="24" width="22" height="16" rx="8" /><rect x="36" y="24" width="22" height="16" rx="8" /><rect x="22" y="28" width="20" height="8" rx="4" fill="none" /></g>}
      {kind === "window" && <g {...common}><rect x="8" y="12" width="48" height="40" rx="5" /><line x1="8" y1="22" x2="56" y2="22" /></g>}
      {kind === "slab" && <rect x="14" y="8" width="36" height="48" rx="4" {...common} />}
    </svg>
  );
}
