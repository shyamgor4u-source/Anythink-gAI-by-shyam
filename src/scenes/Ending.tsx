import { useEffect, useRef, useState } from "react";
import type { SceneProps } from "../App";
import { Headline } from "../components/SceneLayout";
import { Btn, Droplet } from "./ui";
import { PERSON, SOCIALS } from "../config/brand";
import { GIFT } from "../data/scenes";
import { ripple } from "../lib/bus";
import { foley } from "../audio/foley";
import { stage } from "../stage/stageControl";

/* ---------------- F12 The Builder ---------------- */
const TIMELINE = ["Mumbai, 2010", "Recruitment, 2013", "CIGNEX, 2014", "Building AI"];

export function Builder({ scene, go, still }: SceneProps) {
  const [revealed, setRevealed] = useState(still);
  useEffect(() => {
    foley.play("reveal");
    if (still) return;
    const t = setTimeout(() => setRevealed(true), 1300);
    return () => clearTimeout(t);
  }, [still]);

  return (
    <div className="absolute inset-0 flex flex-col md:grid md:grid-cols-[minmax(0,44%)_minmax(0,1fr)] pt-[104px] lg:pt-16 pb-14 md:pb-16">
      {/* text */}
      <div className="order-2 md:order-1 relative z-10 flex flex-col justify-end md:justify-center gap-3 md:gap-5 px-5 sm:px-8 md:pl-[5.5vw] md:pr-6">
        <div className="eyebrow rise" style={{ animationDelay: ".2s" }}>{scene.eyebrow}</div>
        <Headline text={scene.headline} accent={scene.accent} className="rise" />
        <div className="rise flex flex-col gap-1.5 md:gap-2 max-w-[34rem]" style={{ animationDelay: ".4s" }}>
          {scene.lines.map((l, i) => <p key={l} className={"lede " + (i === 2 ? "max-md:hidden" : "")}>{l}</p>)}
        </div>
        <ul className="rise flex flex-wrap gap-1.5 md:gap-2 max-w-[34rem]" style={{ animationDelay: ".55s" }} aria-label="Links">
          <li>
            <a href="#gift" onClick={() => foley.play("click")}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-gold/55 bg-gold/10 px-3 text-[12px] md:text-[12.5px] text-[#F5D08A] backdrop-blur transition-colors hover:border-gold hover:text-paper">
              <GiftGlyph /> Free AI skills pack
            </a>
          </li>
          {SOCIALS.map((s) => (
            <li key={s.label}>
              <a href={s.href} target={s.href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer" onClick={() => foley.play("click")}
                className="inline-flex h-8 items-center rounded-full border border-white/15 bg-black/20 px-3 text-[12px] md:text-[12.5px] text-paper/85 backdrop-blur transition-colors hover:border-gold/70 hover:text-paper">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
        <a href={`mailto:${PERSON.email}`} className="rise text-[13px] text-ash hover:text-paper w-fit" style={{ animationDelay: ".6s" }}>{PERSON.email}</a>
        <div className="rise pt-1" style={{ animationDelay: ".7s" }}><Btn onClick={() => go("gift")}>Before you go: a gift</Btn></div>
      </div>

      {/* the reveal */}
      <div className="order-1 md:order-2 relative flex-1 min-h-0 flex items-center justify-center">
        {/* threads in the three chapter colours wind in */}
        <svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full pointer-events-none" aria-hidden>
          {[["#A3221C", "M-40 120 C 120 60, 200 260, 300 300"], ["#7FD3E6", "M640 160 C 480 80, 420 280, 300 300"], ["#E0B15A", "M300 660 C 180 520, 420 420, 300 300"]].map(([c, d], i) => (
            <path key={c} d={d} fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round" opacity=".85"
              style={{ strokeDasharray: 700, strokeDashoffset: still ? 0 : 700, animation: still ? undefined : `thread 1.6s ${i * 0.15}s cubic-bezier(.22,1,.36,1) forwards`, filter: `drop-shadow(0 0 6px ${c})` }} />
          ))}
          {/* timeline ribbon unrolling behind */}
          <g style={{ opacity: revealed ? 1 : 0, transition: "opacity 1s .4s" }}>
            <line x1="40" y1="540" x2="560" y2="540" stroke="#E0B15A" strokeWidth="1.2" opacity=".5"
              style={{ strokeDasharray: 520, strokeDashoffset: revealed ? 0 : 520, transition: "stroke-dashoffset 1.6s cubic-bezier(.22,1,.36,1) .3s" }} />
            {TIMELINE.map((t, i) => (
              <g key={t} transform={`translate(${90 + i * 140} 540)`}>
                <circle r="3.5" fill="#E0B15A" />
                <text y="-12" textAnchor="middle" fill="#A39C91" fontSize="11" fontFamily="Inter">{t}</text>
              </g>
            ))}
            <text x="300" y="574" textAnchor="middle" fill="#F5D08A" fontSize="14" fontFamily="Space Grotesk" letterSpacing="3">13+ YEARS</text>
          </g>
        </svg>
        {/* chrome resolving into the formal headshot */}
        <div className="relative rounded-[46%_54%_50%_50%/52%_48%_52%_48%] overflow-hidden" style={{ width: "min(46vh, 60vw, 430px)", aspectRatio: "1", boxShadow: "0 0 0 1px rgba(224,177,90,.4), 0 0 80px rgba(224,177,90,.25)", animation: "wobble 10s ease-in-out infinite" }}>
          <img src={PERSON.headshot} alt="Shyam Gor in a grey blazer and white shirt" className="absolute inset-0 h-full w-full object-cover"
            style={{ filter: revealed ? "none" : "grayscale(1) contrast(2.2) brightness(1.5) blur(6px)", transform: revealed ? "scale(1)" : "scale(1.08)", transition: "filter 2.2s cubic-bezier(.22,1,.36,1), transform 2.4s cubic-bezier(.22,1,.36,1)" }} />
          <span aria-hidden className="absolute inset-0 mix-blend-overlay" style={{
            background: "linear-gradient(115deg, #222 0%, #eee 18%, #444 32%, #f5f5f5 46%, #333 62%, #ddd 80%, #222 100%)", backgroundSize: "300% 300%",
            animation: "chromeFlow 3s ease-in-out infinite", opacity: revealed ? 0 : 1, transition: "opacity 2s ease",
          }} />
          <span aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 40%, transparent 55%, rgba(7,6,5,.55) 100%)" }} />
        </div>
        <style>{"@keyframes thread{to{stroke-dashoffset:0}} @keyframes chromeFlow{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}"}</style>
      </div>
    </div>
  );
}

export function GiftGlyph({ size = 13 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
      <rect x="2" y="6" width="12" height="8" rx="1.2" /><path d="M1.5 4h13v2h-13zM8 4v10" /><path d="M8 4C6.5 1.5 4 2 4.6 3.4 5 4.2 8 4 8 4zM8 4c1.5-2.5 4-2 3.4-.6C11 4.2 8 4 8 4z" />
    </svg>
  );
}

/* ---------------- F14 Your thought next ---------------- */
export function Contact({ scene, go }: SceneProps) {
  const [form, setForm] = useState({ name: "", email: "", idea: "" });
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const [fine, setFine] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    setFine(mq.matches);
    const m = (e: PointerEvent) => { if (cursor.current) cursor.current.style.transform = `translate(${e.clientX - 9}px, ${e.clientY - 12}px)`; };
    window.addEventListener("pointermove", m);
    return () => window.removeEventListener("pointermove", m);
  }, []);

  const key = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key.length !== 1 && e.key !== "Backspace") return;
    const r = e.currentTarget.getBoundingClientRect();
    const approx = Math.min(r.width - 16, 16 + e.currentTarget.value.length * 7.5);
    ripple(r.left + approx, r.bottom + 6, 0.45);
    foley.play("key");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email) || !form.idea.trim()) {
      setErr("Add your name, a valid email and your idea in one line.");
      return;
    }
    setErr(null);
    const subject = `A thought for Anythink/g AI, from ${form.name.trim()}`;
    const body = `Name: ${form.name.trim()}\nEmail: ${form.email.trim()}\n\nMy idea, in one line:\n${form.idea.trim()}\n\nSent from the Anythink/g AI story.`;
    const href = `mailto:${PERSON.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const a = document.createElement("a");
    a.href = href; a.rel = "noopener"; a.click();
    foley.play("plop");
    setSent(true);
    stage.boost = 0.8;
    setTimeout(() => { ripple(window.innerWidth * (window.innerWidth < 768 ? 0.5 : 0.68), window.innerHeight * 0.78, 1.6); foley.play("ripple"); stage.boost = 0; }, 700);
  };

  const field = "w-full h-12 rounded-xl bg-black/35 border border-white/12 px-4 text-[15px] text-paper placeholder:text-ash/60 outline-none transition-colors focus:border-gold/70 select-text";

  return (
    <div className="absolute inset-0" style={{ cursor: fine ? "none" : undefined }}>
      {fine && <div ref={cursor} className="pointer-events-none fixed left-0 top-0 z-[60]" style={{ transform: "translate(-100px,-100px)" }} aria-hidden><Droplet size={14} /></div>}
      <div className="absolute inset-0 flex flex-col md:grid md:grid-cols-[minmax(0,40%)_minmax(0,1fr)] pt-[104px] lg:pt-16 pb-14 md:pb-16">
        <div className="relative z-10 flex flex-col justify-center gap-3 md:gap-6 px-5 sm:px-8 md:pl-[5.5vw] md:pr-4 max-md:pt-2">
          <div className="eyebrow rise">{scene.eyebrow}</div>
          <Headline text={scene.headline} accent={scene.accent} className="rise max-w-[11ch]" />
          <p className="lede rise max-w-[28rem]" style={{ animationDelay: ".3s" }}>{scene.lines[0]}</p>
        </div>
        <div className="relative flex-1 min-h-0 flex items-start md:items-center justify-center px-5 md:pr-[6vw] max-md:pt-2">
          {!sent ? (
            <form onSubmit={submit} noValidate className="glass rise w-full max-w-[460px] rounded-[26px] p-5 md:p-7 flex flex-col gap-3 md:gap-4" style={{ animationDelay: ".4s", cursor: fine ? "none" : undefined }}>
              <label className="flex flex-col gap-1.5"><span className="text-[12px] text-ash">Name</span>
                <input className={field} style={{ cursor: "text" }} autoComplete="name" value={form.name} onKeyDown={key} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
              <label className="flex flex-col gap-1.5"><span className="text-[12px] text-ash">Email</span>
                <input className={field} style={{ cursor: "text" }} type="email" autoComplete="email" inputMode="email" value={form.email} onKeyDown={key} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
              <label className="flex flex-col gap-1.5"><span className="text-[12px] text-ash">Your idea, in one line</span>
                <input className={field} style={{ cursor: "text" }} maxLength={160} value={form.idea} onKeyDown={key} onChange={(e) => setForm({ ...form, idea: e.target.value })} placeholder="An agent that…" /></label>
              {err && <p className="text-[12.5px] text-[#F5D08A]" role="alert">{err}</p>}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button type="submit" className="btn btn-solid" style={{ cursor: fine ? "none" : "pointer" }}><span className="drop" />Send the thought</button>
                <button type="button" className="link-quiet" style={{ cursor: fine ? "none" : "pointer" }} onClick={() => { foley.play("click"); go("thinker"); }}>Replay the story</button>
              </div>
              <p className="text-[11px] text-ash/80">Sends to {PERSON.email} from your own mail app. · <a href={GIFT.zip} download={GIFT.file} className="text-[#F5D08A] hover:text-paper" style={{ cursor: fine ? "none" : "pointer" }} onClick={() => foley.play("click")}>Free AI skills pack ↓</a></p>
            </form>
          ) : (
            <div className="rise w-full max-w-[460px] text-center flex flex-col items-center gap-4" role="status">
              <div className="relative h-36 w-full">
                <div className="absolute left-1/2 -translate-x-1/2" style={{ animation: "sentDrop .8s cubic-bezier(.55,0,1,.45) forwards" }}><Droplet size={20} /></div>
                {[0, 1, 2].map((i) => <span key={i} className="absolute left-1/2 bottom-2 rounded-[50%] border border-gold/50" style={{ width: 20, height: 6, transform: "translateX(-50%)", animation: `sentRing 2s ${0.75 + i * 0.2}s cubic-bezier(.22,1,.36,1) both` }} />)}
              </div>
              <h2 className="font-display text-[26px] md:text-[30px] tracking-[-0.02em]">Your thought is on its way.</h2>
              <p className="lede max-w-[24rem]">Your mail app opened with it addressed to {PERSON.email}. Hit send there, and we'll reply with how we'd build it.</p>
              <div className="flex gap-3 pt-2">
                <Btn onClick={() => go("thinker")}>Replay the story</Btn>
                <Btn variant="ghost" sound="click" onClick={() => setSent(false)}>Edit</Btn>
              </div>
              <style>{"@keyframes sentDrop{from{top:0;opacity:1}to{top:118px;opacity:0}} @keyframes sentRing{from{width:20px;height:6px;opacity:1}to{width:280px;height:40px;opacity:0}}"}</style>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
