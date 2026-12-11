import { useEffect, useRef, useState } from "react";
import type { SceneProps } from "../App";
import { SceneLayout, Lines } from "../components/SceneLayout";
import { Btn, Actions, ExtLink } from "./ui";
import { FILMSTRIP } from "../data/scenes";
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

/* ---------------- F03 Banaras, 2005 ---------------- */
type Drop = { x: number; y: number; r: number; vy: number; trail: number };
export function Banaras({ scene, go, still }: SceneProps) {
  const [jump, setJump] = useState(false);
  const mouse = useRef({ x: window.innerWidth * 0.62, y: window.innerHeight * 0.55 });
  const drops = useRef<Drop[]>([]);
  const ribbon = useRef<{ x: number; y: number }[]>([]);
  const jumpRef = useRef(false);
  jumpRef.current = jump;

  useEffect(() => {
    const m = (e: PointerEvent) => { mouse.current = { x: e.clientX, y: e.clientY }; };
    window.addEventListener("pointermove", m);
    foley.play("rain", 0.6);
    return () => window.removeEventListener("pointermove", m);
  }, []);

  const canvas = useCanvasLoop((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    // fine falling rain streaks
    ctx.strokeStyle = "rgba(243,239,230,0.10)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 140; i++) {
      const sx = ((i * 97.13) % 1) * w + ((i * 53) % w);
      const x = (sx + t * 60) % w;
      const y = ((i * 131.7 + t * (700 + (i % 7) * 60)) % (h + 80)) - 40;
      ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 18);
    }
    ctx.stroke();

    // droplets on glass: grow, then run down with a trail
    const D = drops.current;
    if (D.length < (w < 768 ? 40 : 80) && Math.random() < 0.5) D.push({ x: Math.random() * w, y: Math.random() * h * 0.9, r: 1.5 + Math.random() * 4.5, vy: 0, trail: 0 });
    for (let i = D.length - 1; i >= 0; i--) {
      const d = D[i];
      if (d.r > 3.6 && Math.random() < 0.02) d.vy = 1.5 + Math.random() * 3;
      if (d.vy > 0) { d.y += d.vy * (jumpRef.current ? 6 : 1); d.trail = Math.min(d.trail + d.vy, 90); d.x += Math.sin(d.y * 0.05) * 0.3; }
      if (d.y > h + 20) { D.splice(i, 1); continue; }
      if (d.trail > 0) {
        const g = ctx.createLinearGradient(d.x, d.y - d.trail, d.x, d.y);
        g.addColorStop(0, "rgba(243,239,230,0)"); g.addColorStop(1, "rgba(243,239,230,0.18)");
        ctx.strokeStyle = g; ctx.lineWidth = d.r * 0.7; ctx.beginPath(); ctx.moveTo(d.x, d.y - d.trail); ctx.lineTo(d.x, d.y); ctx.stroke();
      }
      const rg = ctx.createRadialGradient(d.x - d.r * 0.3, d.y - d.r * 0.4, 0, d.x, d.y, d.r);
      rg.addColorStop(0, "rgba(255,248,235,0.85)"); rg.addColorStop(0.35, "rgba(200,180,150,0.25)"); rg.addColorStop(1, "rgba(30,20,15,0.35)");
      ctx.fillStyle = rg; ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r, d.r * 1.15, 0, 0, Math.PI * 2); ctx.fill();
    }

    // the soft red silk ribbon, drifting toward the cursor
    const N = 26;
    const R = ribbon.current;
    const taut = jumpRef.current;
    if (R.length !== N) for (let i = 0; i < N; i++) R[i] = { x: w * (0.4 + i * 0.02), y: h * 0.6 };
    const head = taut ? { x: -w * 0.2, y: h * 0.5 } : { x: mouse.current.x, y: mouse.current.y };
    for (let i = 0; i < N; i++) {
      const target = taut ? { x: w * 1.2 - (i / (N - 1)) * w * 1.4, y: h * 0.5 } :
        i === 0 ? head : { x: R[i - 1].x + Math.sin(t * 0.8 + i * 0.5) * 14 + 6, y: R[i - 1].y + 10 + Math.cos(t * 0.6 + i * 0.35) * 10 };
      const k = taut ? 0.18 : i === 0 ? 0.035 : 0.25;
      R[i].x += (target.x - R[i].x) * k; R[i].y += (target.y - R[i].y) * k;
    }
    for (let pass = 0; pass < 2; pass++) {
      ctx.beginPath();
      ctx.moveTo(R[0].x, R[0].y);
      for (let i = 1; i < N - 1; i++) { const mx = (R[i].x + R[i + 1].x) / 2, my = (R[i].y + R[i + 1].y) / 2; ctx.quadraticCurveTo(R[i].x, R[i].y, mx, my); }
      ctx.strokeStyle = pass === 0 ? "rgba(163,34,28,0.85)" : "rgba(255,170,140,0.35)";
      ctx.lineWidth = pass === 0 ? (w < 768 ? 9 : 14) : 2;
      ctx.lineCap = "round";
      ctx.shadowColor = "rgba(200,40,30,0.8)"; ctx.shadowBlur = pass === 0 ? 24 : 0;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
  }, still);

  const doJump = () => {
    setJump(true);
    stage.wipeFrom = { x: 0, y: window.innerHeight / 2 };
    foley.play("pour");
    setTimeout(() => go("parallel-us"), still ? 60 : 900);
  };

  return (
    <>
      <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(180deg, rgba(110,70,30,.18), rgba(60,30,10,.12))", mixBlendMode: "color" }} />
      <canvas ref={canvas} className="absolute inset-0 h-full w-full pointer-events-none transition-transform duration-700" style={{ transform: jump ? "translateX(-30vw) skewX(-8deg)" : "none", filter: jump ? "blur(3px)" : "none" }} aria-hidden />
      <SceneLayout scene={scene} headlineClass="max-w-[13ch]">
        <Lines lines={scene.lines} />
        <Actions><Btn onClick={doJump} sound="swell">Jump 21 years</Btn></Actions>
      </SceneLayout>
    </>
  );
}

/* ---------------- F04 Mumbai Central, 2026 ---------------- */
function graphemes(s: string) {
  const Seg = (Intl as unknown as { Segmenter?: new (l: string, o: { granularity: string }) => { segment: (s: string) => Iterable<{ segment: string }> } }).Segmenter;
  return Seg ? Array.from(new Seg("hi", { granularity: "grapheme" }).segment(s), (x) => x.segment) : Array.from(s);
}
export function ParallelUs({ scene, go, still }: SceneProps) {
  const [hindi, english] = scene.lines;
  const parts = useRef(graphemes(hindi)).current;
  const [n, setN] = useState(still ? parts.length : 0);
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

  return (
    <>
      <canvas ref={canvas} className="absolute inset-0 h-full w-full pointer-events-none" aria-hidden />
      {/* the red ribbon, pressed like a bookmark */}
      <div aria-hidden className="pointer-events-none absolute top-0 left-[3.2vw] max-md:left-3 w-[10px] md:w-[12px] rounded-b-[2px]" style={{
        height: "62vh", background: "linear-gradient(180deg, #5c100c, #A3221C 40%, #c8382c)", boxShadow: "0 0 24px rgba(163,34,28,.55)",
        clipPath: "polygon(0 0,100% 0,100% 100%,50% 94%,0 100%)", animation: still ? undefined : "ribbonDrop 1.6s cubic-bezier(.22,1,.36,1) both",
      }} />
      <style>{"@keyframes ribbonDrop{from{transform:translateY(-100%)}to{transform:none}}"}</style>
      <SceneLayout scene={scene} headlineClass="max-w-[14ch]">
        <div className="max-w-[34rem]">
          <p lang="hi" className="font-hindi text-[clamp(1.15rem,1.7vw,1.6rem)] leading-[1.55] text-paper min-h-[3.1em]" aria-label={hindi}>
            <span aria-hidden>{parts.slice(0, n).join("")}</span>
            <span aria-hidden className="inline-block w-[2px] h-[1em] align-[-0.12em] ml-0.5 bg-[#E0574B]" style={{ animation: "pulse 1s steps(2) infinite", opacity: done ? 0 : 1 }} />
          </p>
          <p className="lede italic mt-2 transition-all duration-1000" style={{ opacity: done ? 1 : 0, transform: done ? "none" : "translateY(8px)" }}>{english}</p>
        </div>
        <Actions>
          <ExtLink href={LINKS.youtubeEpisode} className="btn btn-solid">
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden><path fill="#A3221C" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15V9l5.8 3-5.8 3z" /></svg>
            Watch on YouTube
          </ExtLink>
          <ExtLink href={LINKS.instagramParallel}>Follow on Instagram</ExtLink>
        </Actions>
        <div><button type="button" className="link-quiet" onClick={() => { foley.play("click"); go("made-with-ai"); }}>How it was made →</button></div>
      </SceneLayout>
    </>
  );
}

/* ---------------- F05 Made with AI ---------------- */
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
          <Btn onClick={() => go("slatora-edits")} sound="pour">Open the studio</Btn>
          <Btn variant="ghost" onClick={() => go("crossroads")} sound="click">Choose another thought</Btn>
        </Actions>
      </SceneLayout>
    </div>
  );
}
