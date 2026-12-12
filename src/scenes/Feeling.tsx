import { useEffect, useRef, useState } from "react";
import type { SceneProps } from "../App";
import { SceneLayout, Lines } from "../components/SceneLayout";
import { Btn, Actions, ExtLink } from "./ui";
import { FILMSTRIP, PARALLEL_SNAPS, PARALLEL_THUMB } from "../data/scenes";
import { LINKS } from "../config/brand";
import { ripple } from "../lib/bus";
import { foley } from "../audio/foley";
import { stage } from "../stage/stageControl";

/* ------- shared: a canvas that fills the viewport and redraws every frame ------- */
function useCanvasLoop(draw: (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => void, still: boolean) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, raf = 0;
    const size = () => { w = c.clientWidth; h = c.clientHeight; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size();
    window.addEventListener("resize", size);
    const start = performance.now();
    const loop = () => {
      drawRef.current(ctx, w, h, (performance.now() - start) / 1000);
      if (!still) raf = requestAnimationFrame(loop);
    };
    loop();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", size); };
  }, [still]);
  return ref;
}

/* ---------------- F06 The Parallel Us ---------------- */
function graphemes(s: string) {
  const Seg = (Intl as unknown as { Segmenter?: new (l: string, o: { granularity: string }) => { segment: (s: string) => Iterable<{ segment: string }> } }).Segmenter;
  return Seg ? Array.from(new Seg("hi", { granularity: "grapheme" }).segment(s), (x) => x.segment) : Array.from(s);
}
export function ParallelUs({ scene, go, still }: SceneProps) {
  const [hindi, english, about] = scene.lines;
  const parts = useRef(graphemes(hindi)).current;
  const [n, setN] = useState(still ? parts.length : 0);
  const [snap, setSnap] = useState(1);
  useEffect(() => {
    if (still) return;
    let i = 0;
    const start = setTimeout(function tick() {
      i++; setN(i);
      if (i < parts.length) timer = setTimeout(tick, parts[i - 1] === " " ? 120 : parts[i - 1] === "." ? 160 : 70);
    }, 900);
    let timer: ReturnType<typeof setTimeout> | undefined;
    return () => { clearTimeout(start); clearTimeout(timer); };
  }, [parts, still]);
  const done = n >= parts.length;

  const canvas = useCanvasLoop((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    // passing train: warm light streaks stretched into liquid trails
    for (let i = 0; i < 26; i++) {
      const y = h * (0.48 + ((i * 37) % 23) / 100) + Math.sin(t * 0.7 + i) * 2;
      const speed = 900 + (i % 5) * 260;
      const len = 120 + ((i * 53) % 260);
      const x = ((t * speed + i * 211) % (w + len * 2)) - len;
      const hue = i % 4 === 0 ? "255,90,70" : "255,196,120";
      const g = ctx.createLinearGradient(x - len, 0, x, 0);
      g.addColorStop(0, `rgba(${hue},0)`); g.addColorStop(1, `rgba(${hue},${0.14 + (i % 3) * 0.06})`);
      ctx.strokeStyle = g; ctx.lineWidth = 1 + (i % 3); ctx.beginPath(); ctx.moveTo(x - len, y); ctx.lineTo(x, y); ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
  }, still);

  const pick = (i: number, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    ripple(r.left + r.width / 2, r.top + r.height / 2, 0.9);
    foley.play("click");
    setSnap(i);
  };

  const gallery = (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 md:gap-4 px-4 md:pl-[1vw] md:pr-[5vw]">
      <ul className="flex w-full max-w-[760px] h-[min(62vh,560px)] max-md:h-full max-md:max-h-[300px] gap-1.5 md:gap-3" aria-label="Snapshots from The Parallel Us">
        {PARALLEL_SNAPS.map((s, i) => {
          const on = snap === i;
          return (
            <li key={s.src} className="relative min-w-0 rise transition-[flex-grow] duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)]" style={{ flexGrow: on ? 2.6 : 1, flexBasis: 0, animationDelay: `${0.15 + i * 0.1}s` }}>
              <button type="button" onClick={(e) => pick(i, e.currentTarget)} aria-pressed={on} aria-label={`Snapshot: ${s.alt}`}
                className={"group relative block h-full w-full overflow-hidden rounded-[18px] md:rounded-[22px] border cursor-pointer transition-all duration-700 " + (on ? "border-[#E0574B]/70 shadow-[0_0_40px_rgba(163,34,28,.45)]" : "border-white/10 hover:border-white/30")}>
                <img src={s.src} alt={s.alt} loading="eager" className="absolute inset-0 h-full w-full object-cover transition-all duration-[900ms]"
                  style={{ objectPosition: "50% 35%", filter: on ? "none" : "saturate(.6) brightness(.6)", transform: on ? "scale(1.02)" : "scale(1.08)" }} />
                <span aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(180deg, transparent 55%, rgba(7,6,5,.85))" }} />
                <span className="absolute left-3 right-3 bottom-2.5 md:bottom-3.5 text-left font-display text-[11px] md:text-[13px] leading-tight text-paper transition-opacity duration-500 whitespace-nowrap overflow-hidden text-ellipsis" style={{ opacity: on ? 1 : 0 }}>{s.cap}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="text-[11px] md:text-[12px] text-ash">Stills from Episode 1 · tap a frame</p>
    </div>
  );

  return (
    <>
      <canvas ref={canvas} className="absolute inset-0 h-full w-full pointer-events-none" aria-hidden />
      {/* the red ribbon, pressed like a bookmark */}
      <div aria-hidden className="pointer-events-none absolute top-0 left-[3.2vw] max-md:left-3 w-[10px] md:w-[12px] rounded-b-[2px]" style={{
        height: "62vh", background: "linear-gradient(180deg, #5c100c, #A3221C 40%, #c8382c)", boxShadow: "0 0 24px rgba(163,34,28,.55)",
        clipPath: "polygon(0 0,100% 0,100% 100%,50% 94%,0 100%)", animation: still ? undefined : "ribbonDrop 1.6s cubic-bezier(.22,1,.36,1) both",
      }} />
      <style>{"@keyframes ribbonDrop{from{transform:translateY(-100%)}to{transform:none}}"}</style>
      <SceneLayout scene={scene} stage={gallery} headlineClass="max-w-[14ch]" textClass="md:!gap-4">
        <div className="max-w-[34rem]">
          <p lang="hi" className="font-hindi text-[clamp(1.05rem,1.5vw,1.4rem)] leading-[1.5] text-paper min-h-[3em]" aria-label={hindi}>
            <span aria-hidden>{parts.slice(0, n).join("")}</span>
            <span aria-hidden className="inline-block w-[2px] h-[1em] align-[-0.12em] ml-0.5 bg-[#E0574B]" style={{ animation: "pulse 1s steps(2) infinite", opacity: done ? 0 : 1 }} />
          </p>
          <p className="lede italic mt-1 transition-all duration-1000" style={{ opacity: done ? 1 : 0, transform: done ? "none" : "translateY(8px)" }}>{english}</p>
          <p className="text-[13px] leading-snug text-ash mt-2 max-md:hidden">{about}</p>
        </div>
        <a href={LINKS.youtubeEpisode} target="_blank" rel="noopener noreferrer" onClick={() => foley.play("click")}
          className="group max-md:hidden flex w-fit items-center gap-3 rounded-2xl border border-white/12 bg-black/30 p-1.5 pr-4 transition-colors hover:border-[#E0574B]/70">
          <img src={PARALLEL_THUMB} alt="Episode 1 thumbnail: young Meera in 2005 and Meera in 2026" className="h-[54px] w-[96px] rounded-xl object-cover" />
          <span className="flex flex-col"><span className="text-[11px] uppercase tracking-[0.14em] text-ash">Episode 1</span><span className="font-display text-[14px] text-paper">Watch on YouTube ↗</span></span>
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        <Actions>
          <ExtLink href={LINKS.youtubeChannel} className="btn btn-solid">
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden><path fill="#A3221C" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15V9l5.8 3-5.8 3z" /></svg>
            YouTube
          </ExtLink>
          <ExtLink href={LINKS.instagramParallel}>Instagram</ExtLink>
          <button type="button" className="link-quiet" onClick={() => { foley.play("click"); go("made-with-ai"); }}>How it was made →</button>
        </Actions>
      </SceneLayout>
    </>
  );
}

/* ---------------- F07 Made with AI ---------------- */
export function MadeWithAI({ scene, go }: SceneProps) {
  const [flipped, setFlipped] = useState<boolean[]>([false, false, false, false]);
  const count = flipped.filter(Boolean).length;
  const mix = count / 4; // red slowly gives way to gold
  const accent = `color-mix(in srgb, #E0B15A ${Math.round(mix * 100)}%, #A3221C)`;
  useEffect(() => { stage.boost = mix * 0.6; stage.tint = mix > 0.5 ? "#E0B15A" : null; }, [mix]);
  useEffect(() => () => { stage.boost = 0; stage.tint = null; }, []);

  const flip = (i: number, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    ripple(r.left + r.width / 2, r.top + r.height / 2, 1);
    foley.play("click");
    setFlipped((f) => f.map((v, j) => (j === i ? !v : v)));
  };

  const cards = (
    <div className="absolute inset-0 flex items-center justify-center px-4 md:px-[4vw]">
      <div className="relative w-full max-w-[860px]">
        {/* filmstrip perforations */}
        <div aria-hidden className="absolute -inset-x-2 -top-6 h-3 rounded-sm opacity-50" style={{ background: `repeating-linear-gradient(90deg, transparent 0 10px, ${accent} 10px 22px)`, maskImage: "linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)" }} />
        <div aria-hidden className="absolute -inset-x-2 -bottom-6 h-3 rounded-sm opacity-50" style={{ background: `repeating-linear-gradient(90deg, transparent 0 10px, ${accent} 10px 22px)`, maskImage: "linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)" }} />
        <ol className="grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-4" style={{ perspective: 1200 }}>
          {FILMSTRIP.map((f, i) => (
            <li key={f.k} className="rise" style={{ animationDelay: `${0.2 + i * 0.12}s` }}>
              <button type="button" aria-pressed={flipped[i]} aria-label={`${f.title}: ${flipped[i] ? f.body : "flip to see how it was made"}`}
                onClick={(e) => flip(i, e.currentTarget)}
                className="relative block w-full aspect-[3/4] max-md:aspect-[4/3] cursor-pointer [transform-style:preserve-3d] transition-transform duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)]"
                style={{ transform: flipped[i] ? "rotateY(180deg)" : "none" }}>
                <span className="glass absolute inset-0 rounded-2xl flex flex-col justify-between p-4 md:p-5 [backface-visibility:hidden] overflow-hidden">
                  <span aria-hidden className="absolute inset-0 opacity-60" style={{ background: `radial-gradient(120% 80% at 30% 0%, ${i < 2 ? "#A3221C55" : "#E0B15A44"}, transparent 60%)` }} />
                  <span className="relative font-display text-[12px] text-ash tracking-[0.18em]">{f.front}</span>
                  <span className="relative">
                    <span className="block font-display text-[19px] md:text-[22px] leading-tight text-paper">{f.title}</span>
                    <span className="block text-[12px] text-ash mt-1.5">Tap to flip</span>
                  </span>
                </span>
                <span className="absolute inset-0 rounded-2xl p-4 md:p-5 flex flex-col justify-end gap-2 [backface-visibility:hidden] [transform:rotateY(180deg)] border"
                  style={{ borderColor: accent, background: `linear-gradient(160deg, color-mix(in srgb, ${accent} 30%, #070605), #0b0907 70%)` }}>
                  <span className="font-display text-[14px] md:text-[15px] text-paper">{f.title}</span>
                  <span className="text-[12px] md:text-[13px] leading-snug text-paper/75">{f.body}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );

  return (
    <div className="absolute inset-0" style={{ ["--accent" as string]: accent, ["--accent-hi" as string]: `color-mix(in srgb, #F5D08A ${Math.round(mix * 100)}%, #E0574B)` }}>
      <SceneLayout scene={scene} stage={cards} headlineClass="max-w-[14ch]">
        <Lines lines={scene.lines} />
        <Actions>
          <Btn onClick={() => go("copilot")} sound="pour">What's being built now</Btn>
          <Btn variant="ghost" onClick={() => go("parallel-us")} sound="click">Back to the series</Btn>
        </Actions>
      </SceneLayout>
    </div>
  );
}
