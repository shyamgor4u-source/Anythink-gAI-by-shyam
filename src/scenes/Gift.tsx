import { useRef, useState } from "react";
import type { SceneProps } from "../App";
import { SceneLayout } from "../components/SceneLayout";
import { Btn, Actions, Droplet } from "./ui";
import { GIFT, GIFT_SKILLS } from "../data/scenes";
import { ripple } from "../lib/bus";
import { foley } from "../audio/foley";
import { stage } from "../stage/stageControl";

const BURST = Array.from({ length: 10 }, (_, i) => {
  const a = (-90 + (i - 4.5) * 17) * (Math.PI / 180);
  const d = 120 + (i % 3) * 40;
  return { dx: Math.cos(a) * d, dy: Math.sin(a) * d, s: 6 + (i % 3) * 3, delay: (i % 4) * 0.04 };
});

/* ---------------- F13 A gift for you ---------------- */
export function Gift({ scene, go, still }: SceneProps) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLButtonElement>(null);

  const unwrap = () => {
    if (open) return;
    setOpen(true);
    foley.play("reveal");
    const r = boxRef.current?.getBoundingClientRect();
    if (r) ripple(r.left + r.width / 2, r.top + r.height * 0.35, 1.5);
    stage.boost = 0.7;
    setTimeout(() => { stage.boost = 0; }, 1400);
  };

  const t = (ms: string) => (still ? "none" : ms);

  const box = (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 md:gap-8 px-4 md:pr-[5vw]">
      <button ref={boxRef} id="gift-box" type="button" onClick={unwrap} aria-expanded={open}
        aria-label={open ? "The gift is open: ten AI skills" : "Unwrap the gift"}
        className={"relative shrink-0 aspect-square outline-none rounded-3xl focus-visible:shadow-[0_0_0_2px_#E0B15A] " + (open ? "cursor-default" : "cursor-pointer")}
        style={{ width: open ? "min(17vh, 30vw, 160px)" : "min(36vh, 58vw, 300px)", transition: t("width .9s cubic-bezier(.22,1,.36,1)"), animation: open || still ? undefined : "giftBob 3.2s ease-in-out infinite" }}>
        {/* glow */}
        <span aria-hidden className="absolute -inset-[30%] rounded-full" style={{ background: "radial-gradient(circle, rgba(224,177,90,.45), rgba(224,177,90,.08) 45%, transparent 68%)", opacity: open ? 1 : 0.55, transform: open ? "scale(1.25)" : "scale(1)", transition: t("all 1.2s ease") }} />
        {/* light pouring out */}
        <span aria-hidden className="absolute left-[14%] right-[14%] bottom-[66%] h-[110%] origin-bottom" style={{ background: "linear-gradient(to top, rgba(255,214,130,.75), rgba(255,214,130,.12) 60%, transparent)", clipPath: "polygon(12% 100%, 88% 100%, 100% 0, 0 0)", opacity: open ? 0.9 : 0, transform: open ? "scaleY(1)" : "scaleY(.2)", transition: t("all 1s .15s ease"), filter: "blur(2px)" }} />
        {/* body */}
        <span aria-hidden className="absolute left-[8%] right-[8%] bottom-0 top-[34%] rounded-[12%_12%_14%_14%/10%_10%_16%_16%] overflow-hidden"
          style={{ background: "linear-gradient(160deg,#241a0e 0%,#0e0b08 55%,#060504 100%)", boxShadow: "inset 0 0 0 1px rgba(224,177,90,.45), inset 0 18px 30px rgba(224,177,90,.12), 0 30px 60px rgba(0,0,0,.6)" }}>
          <span className="absolute inset-y-0 left-1/2 w-[15%] -translate-x-1/2" style={{ background: "linear-gradient(90deg,#8a5a17,#f5cf7c 45%,#fff1c9 52%,#E0B15A 60%,#8a5a17)" }} />
          <span className="absolute inset-0" style={{ background: "linear-gradient(115deg, transparent 30%, rgba(255,240,200,.12) 45%, transparent 60%)", backgroundSize: "250% 100%", animation: still ? undefined : "giftSheen 4s ease-in-out infinite" }} />
        </span>
        {/* lid + bow */}
        <span aria-hidden className="absolute left-[3%] right-[3%] top-[20%] h-[17%]"
          style={{ transform: open ? "translate(-14%, -120%) rotate(-18deg)" : "none", opacity: open ? 0.92 : 1, transition: t("transform .9s cubic-bezier(.34,1.56,.64,1), opacity .9s") }}>
          <span className="absolute inset-0 rounded-[10px]" style={{ background: "linear-gradient(170deg,#2c2012,#120d08)", boxShadow: "inset 0 0 0 1px rgba(224,177,90,.55), 0 10px 24px rgba(0,0,0,.55)" }} />
          <span className="absolute inset-y-0 left-1/2 w-[15%] -translate-x-1/2" style={{ background: "linear-gradient(90deg,#8a5a17,#f5cf7c 45%,#fff1c9 52%,#E0B15A 60%,#8a5a17)" }} />
          {/* bow */}
          <span className="absolute left-1/2 bottom-[88%] h-[150%] w-[64%] -translate-x-1/2">
            <span className="absolute bottom-0 left-[4%] h-[92%] w-[46%] rounded-[50%_50%_50%_50%/60%_60%_40%_40%] border-[5px] border-[#E0B15A] origin-bottom-right" style={{ transform: open ? "rotate(-48deg) scale(.9)" : "rotate(-28deg)", transition: t("transform .9s"), boxShadow: "0 0 14px rgba(224,177,90,.45)" }} />
            <span className="absolute bottom-0 right-[4%] h-[92%] w-[46%] rounded-[50%_50%_50%_50%/60%_60%_40%_40%] border-[5px] border-[#E0B15A] origin-bottom-left" style={{ transform: open ? "rotate(48deg) scale(.9)" : "rotate(28deg)", transition: t("transform .9s"), boxShadow: "0 0 14px rgba(224,177,90,.45)" }} />
            <span className="absolute bottom-[-10%] left-1/2 h-[30%] aspect-square -translate-x-1/2 rounded-full" style={{ background: "radial-gradient(circle at 35% 35%, #fff1c9, #E0B15A 55%, #8a5a17)" }} />
          </span>
        </span>
        {/* droplet burst */}
        {open && !still && BURST.map((b, i) => (
          <span key={i} aria-hidden className="absolute left-1/2 top-[34%]" style={{ ["--dx" as string]: b.dx + "px", ["--dy" as string]: b.dy + "px", animation: "giftBurst 1.3s " + b.delay + "s cubic-bezier(.22,1,.36,1) both" }}>
            <Droplet size={b.s} />
          </span>
        ))}
      </button>
      {!open && <p className="text-[11px] uppercase tracking-[0.22em] text-[#F5D08A]" style={{ animation: still ? undefined : "pulse 2.4s ease-in-out infinite" }}>Tap to unwrap</p>}
      {open && <p className="rise text-[11px] uppercase tracking-[0.2em] text-[#F5D08A] -mb-1 md:-mb-3">{GIFT.name}</p>}
      {open && (
        <ul aria-label="The ten skills in the pack" className="flex max-w-[620px] flex-wrap justify-center gap-1.5 md:gap-2">
          {GIFT_SKILLS.map((s, i) => (
            <li key={s} style={{ animation: still ? undefined : "chipRise .7s " + (0.35 + i * 0.06) + "s cubic-bezier(.22,1,.36,1) both" }}>
              <span className="inline-flex h-7 md:h-8 items-center gap-1.5 rounded-full border border-gold/35 bg-black/40 px-2.5 md:px-3 text-[11.5px] md:text-[12.5px] text-paper/90 backdrop-blur">
                <span className="text-[10px] text-[#F5D08A] tabular-nums">{String(i + 1).padStart(2, "0")}</span>{s}
              </span>
            </li>
          ))}
        </ul>
      )}
      <style>{"@keyframes giftBob{0%,100%{transform:translateY(0) rotate(-1deg)}50%{transform:translateY(-10px) rotate(1deg)}} @keyframes giftSheen{0%,100%{background-position:100% 0}50%{background-position:0 0}} @keyframes giftBurst{0%{transform:translate(-50%,0) scale(.4);opacity:0}15%{opacity:1}100%{transform:translate(calc(-50% + var(--dx)),var(--dy)) scale(1);opacity:0}} @keyframes chipRise{from{opacity:0;transform:translateY(-24px) scale(.85);filter:blur(6px)}to{opacity:1;transform:none;filter:none}}"}</style>
    </div>
  );

  return (
    <SceneLayout scene={scene} stage={box} headlineClass="max-w-[12ch]">
      <div className="flex flex-col gap-2 max-w-[30rem]">
        <p className="lede"><strong className="font-medium text-[#F5D08A]">{scene.lines[0]}</strong></p>
        <p className="lede max-md:hidden">{scene.lines[1]}</p>
      </div>
      <Actions>
        {open ? (
          <a href={GIFT.zip} download={GIFT.file} className="btn btn-solid rise" onClick={() => foley.play("plop")}>
            <span className="drop" aria-hidden />Download the free pack
          </a>
        ) : (
          <Btn onClick={unwrap} sound="swell">Unwrap your gift</Btn>
        )}
        <Btn variant="ghost" sound="click" onClick={() => go("contact")}>What will you think next?</Btn>
      </Actions>
      <p className="text-[11.5px] text-ash">ZIP · {GIFT.size} · 10 skills · works in ChatGPT, Claude and Gemini<span className="max-md:hidden"> · start with README.md</span></p>
    </SceneLayout>
  );
}
