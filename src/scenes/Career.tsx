import { useEffect, useState } from "react";
import type { SceneProps } from "../App";
import { SceneLayout, Lines } from "../components/SceneLayout";
import { Btn, Actions, ExtLink } from "./ui";
import { CAREER_START, CIGNEX_LADDER, OUTCOMES, REPORT_STEPS } from "../data/scenes";
import { LINKS } from "../config/brand";
import { ripple } from "../lib/bus";
import { foley } from "../audio/foley";
import { stage } from "../stage/stageControl";

const at = (el: HTMLElement, s = 1) => { const r = el.getBoundingClientRect(); ripple(r.left + r.width / 2, r.top + r.height / 2, s); };

/* ---------------- F02 Where it started, 2010 ---------------- */
export function CareerStart({ scene, go }: SceneProps) {
  const [i, setI] = useState(0);
  const pick = (n: number, el: HTMLElement) => { at(el, 0.9); foley.play("click"); setI(n); };
  const s = CAREER_START[i];

  const path = (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 md:gap-9 px-5 md:pr-[5vw]">
      <ol className="relative flex w-full max-w-[620px] items-start justify-between" aria-label="Career, 2010 to 2014">
        <span aria-hidden className="absolute left-[8%] right-[8%] top-[22px] md:top-[27px] h-px bg-gold/25" />
        <span aria-hidden className="absolute left-[8%] top-[22px] md:top-[27px] h-[2px] bg-gold shadow-[0_0_10px_#E0B15A] transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)]" style={{ width: `${i * 42}%` }} />
        {CAREER_START.map((c, n) => (
          <li key={c.org} className="relative flex w-[30%] flex-col items-center text-center">
            <button type="button" onClick={(e) => pick(n, e.currentTarget)} aria-pressed={i === n} aria-label={`${c.year}, ${c.place}: ${c.role} at ${c.org}`}
              className={"relative grid h-11 w-11 md:h-14 md:w-14 place-items-center rounded-full border cursor-pointer transition-all duration-500 " + (n <= i ? "border-gold/80 bg-gold/15 shadow-[0_0_22px_rgba(224,177,90,.45)]" : "border-white/20 bg-black/30 hover:border-gold/50")}>
              <span className="block h-2.5 w-2.5 rounded-full" style={{ background: n <= i ? "#F5D08A" : "rgba(243,239,230,.35)", boxShadow: n === i ? "0 0 12px #F5D08A" : "none" }} />
            </button>
            <span className={"mt-2.5 font-display text-[15px] md:text-[20px] " + (n === i ? "text-[#F5D08A]" : "text-paper/80")}>{c.year}</span>
            <span className="text-[11px] md:text-[12px] text-ash">{c.place}</span>
          </li>
        ))}
      </ol>
      <div key={i} className="glass scene-enter w-full max-w-[560px] rounded-[22px] p-4 md:p-6">
        <div className="text-[10.5px] md:text-[11px] uppercase tracking-[0.16em] text-ash">{s.when} · {s.place}</div>
        <div className="mt-1.5 font-display text-[17px] md:text-[22px] leading-tight text-paper">{s.role}</div>
        <div className="mt-0.5 text-[13px] md:text-[14px] text-[#F5D08A]">{s.org}</div>
        <p className="mt-2 md:mt-3 text-[13px] md:text-[14.5px] leading-snug text-paper/80">{s.note}</p>
      </div>
    </div>
  );

  return (
    <SceneLayout scene={scene} stage={path} headlineClass="max-w-[12ch]">
      <Lines lines={scene.lines} />
      <Actions>
        {i < CAREER_START.length - 1
          ? <Btn onClick={() => setI(i + 1)} sound="click">Next stop · {CAREER_START[i + 1].year}</Btn>
          : <Btn onClick={() => go("cignex")} sound="pour">Join CIGNEX, 2014</Btn>}
        {i < CAREER_START.length - 1 && <button type="button" className="link-quiet" onClick={() => { foley.play("click"); go("cignex"); }}>Skip to CIGNEX →</button>}
      </Actions>
    </SceneLayout>
  );
}

/* ---------------- F03 CIGNEX, 2014 to today ---------------- */
export function Cignex({ scene, go, still }: SceneProps) {
  const top = CIGNEX_LADDER.length - 1;
  const [rung, setRung] = useState(still ? top : 0);
  useEffect(() => { stage.boost = (rung / top) * 0.7; stage.wave = rung === top ? 0.4 : 0.1; }, [rung, top]);
  useEffect(() => () => { stage.boost = 0; stage.wave = 0; }, []);
  const climb = (n: number, el?: HTMLElement) => { if (el) at(el, 0.8); foley.play(n === top ? "ripple" : "click"); setRung(n); };
  const done = rung === top;

  const ladder = (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 md:gap-6 px-4 md:pr-[5vw]">
      <ol className="flex w-full max-w-[600px] flex-col-reverse gap-1 md:gap-1.5" aria-label="Roles at CIGNEX, 2014 to today">
        {CIGNEX_LADDER.map((r, n) => {
          const on = n <= rung, cur = n === rung;
          return (
            <li key={r.role}>
              <button type="button" onClick={(e) => climb(n, e.currentTarget)} aria-pressed={on}
                className={"flex w-full items-center gap-3 rounded-xl border px-3 py-1.5 md:py-2.5 text-left cursor-pointer transition-all duration-500 " +
                  (cur ? "border-cyan/70 bg-cyan/10 shadow-[0_0_22px_rgba(127,211,230,.22)]" : on ? "border-white/15 bg-white/[0.04]" : "border-white/[0.07] bg-black/20 opacity-55 hover:opacity-90")}
                style={{ marginLeft: `${n * 3.2}%`, width: `${100 - n * 3.2}%` }}>
                <span className="font-display text-[11px] text-ash w-5 shrink-0">{String(n + 1).padStart(2, "0")}</span>
                <span className="flex-1 min-w-0">
                  <span className={"block font-display text-[12.5px] md:text-[15px] leading-tight " + (cur ? "text-paper" : "text-paper/80")}>{r.role}</span>
                  {r.note && cur && <span className="block text-[11px] md:text-[12px] text-cyan/90 mt-0.5 rise">{r.note}</span>}
                </span>
                {n === 0 && <span title="Annual Award 2015" className="shrink-0 text-[10px] uppercase tracking-[0.12em] rounded-full border border-gold/50 px-2 py-0.5 text-[#F5D08A] max-sm:hidden">Award 2015</span>}
              </button>
            </li>
          );
        })}
      </ol>
      <ul className="grid w-full max-w-[600px] grid-cols-3 gap-2 md:gap-3" aria-label="Verified outcomes">
        {OUTCOMES.map((o, n) => (
          <li key={o.k} className="glass rounded-2xl px-2.5 py-2 md:px-4 md:py-3.5 transition-all duration-700"
            style={{ opacity: done ? 1 : 0.35, transform: done ? "none" : "translateY(6px)", transitionDelay: done ? `${n * 0.12}s` : "0s" }}>
            <span className="block font-display text-[19px] md:text-[28px] leading-none text-[#B6ECF7]">{o.v}</span>
            <span className="block mt-1 text-[11px] md:text-[12.5px] leading-tight text-paper">{o.k}</span>
            <span className="block mt-0.5 text-[10.5px] md:text-[11.5px] leading-tight text-ash max-md:hidden">{o.s}</span>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <SceneLayout scene={scene} stage={ladder} headlineClass="max-w-[12ch]">
      <Lines lines={scene.lines} />
      <p className="text-[12.5px] leading-relaxed text-ash max-w-[32rem] max-md:hidden">Alongside: social media, branding and digital marketing for the HR Association of India (HRAI) since 2020, and mentoring on topmate.io since 2024.</p>
      <Actions>
        {!done ? <Btn onClick={() => climb(rung + 1)} sound="click">Climb · {rung + 2} of {top + 1}</Btn>
          : <Btn onClick={() => go("reports")} sound="pour">Next: the reports</Btn>}
        <ExtLink href={LINKS.linkedin}>LinkedIn</ExtLink>
      </Actions>
    </SceneLayout>
  );
}

/* ---------------- F04 Power BI, Looker Studio & reports ---------------- */
type RK = (typeof REPORT_STEPS)[number]["k"];
export function Reports({ scene, go }: SceneProps) {
  const [k, setK] = useState<RK>("sheet");
  const idx = REPORT_STEPS.findIndex((s) => s.k === k);
  useEffect(() => { stage.boost = idx * 0.25; }, [idx]);
  useEffect(() => () => { stage.boost = 0; }, []);
  const choose = (n: RK, el: HTMLElement) => { at(el, 1); foley.play("click"); setK(n); };

  const board = (
    <div className="absolute inset-0 flex flex-col justify-center gap-3 md:gap-4 px-4 md:pl-[2vw] md:pr-[5vw]">
      <div key={k} className="glass scene-enter relative mx-auto w-full max-w-[720px] aspect-[16/9] max-md:aspect-[16/10] rounded-[22px] overflow-hidden">
        <Board k={k} />
        <span className="absolute left-3 top-3 text-[10.5px] uppercase tracking-[0.16em] text-ash">{REPORT_STEPS[idx].title}</span>
        {k !== "sheet" && <span className="absolute right-3 top-3 text-[10px] uppercase tracking-[0.14em] text-ash/70">Illustrative</span>}
      </div>
      <div className="mx-auto grid w-full max-w-[720px] grid-cols-4 gap-1.5 md:gap-2.5" role="tablist" aria-label="From spreadsheets to decision systems">
        {REPORT_STEPS.map((s, n) => (
          <button key={s.k} type="button" role="tab" aria-selected={k === s.k} onClick={(e) => choose(s.k, e.currentTarget)}
            className={"glass rounded-2xl px-2 md:px-3 py-2 md:py-3 text-left cursor-pointer transition-all duration-500 hover:-translate-y-0.5 " + (k === s.k ? "!border-cyan/70 shadow-[0_0_24px_rgba(127,211,230,.22)]" : n < idx ? "!border-white/20" : "")}>
            <span className="block text-[10px] text-ash">{String(n + 1).padStart(2, "0")}</span>
            <span className={"block font-display text-[12px] md:text-[14px] leading-tight " + (k === s.k ? "text-[#B6ECF7]" : "text-paper")}>{s.title}</span>
          </button>
        ))}
      </div>
      <p key={"n" + k} className="rise mx-auto w-full max-w-[720px] text-center text-[12.5px] md:text-[14px] text-paper/85">{REPORT_STEPS[idx].note}</p>
    </div>
  );

  return (
    <SceneLayout scene={scene} stage={board} headlineClass="max-w-[13ch]">
      <Lines lines={scene.lines} />
      <Actions>
        {idx < REPORT_STEPS.length - 1
          ? <Btn onClick={() => setK(REPORT_STEPS[idx + 1].k)} sound="click">Next: {REPORT_STEPS[idx + 1].title}</Btn>
          : <Btn onClick={() => go("projects")} sound="pour">Then he started building</Btn>}
        {idx < REPORT_STEPS.length - 1 && <button type="button" className="link-quiet" onClick={() => { foley.play("click"); go("projects"); }}>Skip to the builds →</button>}
      </Actions>
    </SceneLayout>
  );
}

const grow = (d: number) => ({ animation: `rise .7s ${d}s cubic-bezier(.22,1,.36,1) both` });

function Board({ k }: { k: RK }) {
  if (k === "sheet") {
    return (
      <div className="absolute inset-0 p-4 pt-9">
        <div className="grid h-full grid-cols-6 grid-rows-7 border-l border-t border-white/10 text-[9px] md:text-[11px] text-ash">
          {Array.from({ length: 42 }, (_, n) => {
            const r = Math.floor(n / 6), c = n % 6;
            const head = r === 0;
            const label = head ? ["Req ID", "Role", "Stage", "Owner", "Status", "Updated"][c] : c === 0 ? `R-${104 + r}` : "";
            return (
              <span key={n} className={"flex items-center border-b border-r border-white/10 px-1.5 " + (head ? "bg-white/[0.05] text-paper/80" : "")}>
                {label || <span className="block h-1.5 rounded-full bg-white/10" style={{ width: `${30 + ((n * 37) % 55)}%` }} />}
              </span>
            );
          })}
        </div>
        <span className="absolute right-6 bottom-5 rounded-md border border-[#F5D08A]/50 bg-black/60 px-2 py-1 text-[10.5px] text-[#F5D08A]" style={{ animation: "pulse 2s ease-in-out infinite" }}>Last updated: by hand</span>
      </div>
    );
  }
  if (k === "powerbi") {
    const bars = [62, 70, 66, 78, 74, 82, 80, 86];
    return (
      <div className="absolute inset-0 grid grid-cols-[1fr_1.6fr] gap-3 p-4 pt-9">
        <div className="flex flex-col gap-2">
          {[["Offer-to-join", "75–85%"], ["Bench", "<8%"], ["Non-agency hiring", "50%+"]].map(([a, b], n) => (
            <div key={a} className="flex-1 rounded-xl border border-white/10 bg-black/30 px-3 py-2 flex flex-col justify-center" style={grow(n * 0.1)}>
              <span className="text-[10px] md:text-[11px] text-ash">{a}</span>
              <span className="font-display text-[17px] md:text-[24px] leading-none text-[#B6ECF7]">{b}</span>
            </div>
          ))}
        </div>
        <div className="rounded-xl border border-white/10 bg-black/30 p-3 flex flex-col">
          <span className="text-[10px] md:text-[11px] text-ash">Utilization by month</span>
          <div className="mt-2 flex flex-1 items-end gap-1.5 md:gap-2">
            {bars.map((h, n) => (
              <span key={n} className="flex-1 rounded-t-md origin-bottom" style={{ height: `${h}%`, background: "linear-gradient(180deg,#B6ECF7,#7FD3E6 40%,rgba(127,211,230,.25))", animation: `barUp .9s ${n * 0.06}s cubic-bezier(.22,1,.36,1) both` }} />
            ))}
          </div>
        </div>
        <style>{"@keyframes barUp{from{transform:scaleY(0)}to{transform:none}}"}</style>
      </div>
    );
  }
  if (k === "looker") {
    const st = [["Sourced", 100], ["Screened", 72], ["Interviewed", 48], ["Offered", 28], ["Joined", 23]] as const;
    return (
      <div className="absolute inset-0 flex flex-col justify-center gap-1.5 md:gap-2.5 p-4 pt-9 md:px-10">
        {st.map(([l, w], n) => (
          <div key={l} className="flex items-center gap-3">
            <span className="w-[24%] text-right text-[10.5px] md:text-[12px] text-ash">{l}</span>
            <span className="flex-1"><span className="block h-5 md:h-7 rounded-md origin-left" style={{ width: `${w}%`, background: `linear-gradient(90deg, rgba(127,211,230,${0.85 - n * 0.1}), rgba(224,177,90,${0.25 + n * 0.12}))`, animation: `barX .9s ${n * 0.1}s cubic-bezier(.22,1,.36,1) both` }} /></span>
          </div>
        ))}
        <span className="mt-1 self-end rounded-full border border-cyan/40 px-2.5 py-1 text-[10.5px] text-[#B6ECF7]"><span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-cyan" style={{ animation: "pulse 1.4s ease-in-out infinite" }} />Live · shared by link</span>
        <style>{"@keyframes barX{from{transform:scaleX(0)}to{transform:none}}"}</style>
      </div>
    );
  }
  return (
    <div className="absolute inset-0 grid md:grid-cols-[1.25fr_1fr] gap-3 p-4 pt-9">
      <div className="rounded-xl border border-white/10 bg-black/30 p-3 md:p-4 flex flex-col gap-1.5 md:gap-2">
        <span className="text-[10.5px] uppercase tracking-[0.14em] text-[#F5D08A]" style={grow(0)}>Leadership report · generated automatically</span>
        {["Hiring funnel", "Utilization", "Bench / non-billable", "Cost"].map((l, n) => (
          <div key={l} className="flex items-center gap-3 border-b border-white/[0.06] pb-1.5" style={grow(0.15 + n * 0.12)}>
            <span className="flex-1 font-display text-[12.5px] md:text-[14px] text-paper/90">{l}</span>
            <svg viewBox="0 0 60 16" className="h-3.5 w-16" aria-hidden><path d={["M0 12 L12 10 L24 11 L36 7 L48 6 L60 3", "M0 9 L12 8 L24 6 L36 7 L48 4 L60 4", "M0 4 L12 6 L24 7 L36 9 L48 10 L60 11", "M0 8 L12 9 L24 7 L36 8 L48 6 L60 7"][n]} fill="none" stroke="#7FD3E6" strokeWidth="1.5" /></svg>
          </div>
        ))}
      </div>
      <div className="max-md:hidden flex flex-col justify-center gap-2 text-[12px]">
        <span className="text-ash uppercase tracking-[0.14em] text-[10px]">Built for</span>
        <div className="flex flex-wrap gap-1.5">{["CXOs", "Leadership"].map((g) => <span key={g} className="rounded-full border border-gold/40 px-2.5 py-1 text-[#F5D08A]">{g}</span>)}</div>
        <span className="text-ash uppercase tracking-[0.14em] text-[10px] mt-2">Sources</span>
        <div className="flex flex-wrap gap-1.5">{["Power BI", "Looker Studio", "Trackers"].map((g) => <span key={g} className="rounded-full border border-white/10 px-2.5 py-1 text-ash">{g}</span>)}</div>
      </div>
    </div>
  );
}
