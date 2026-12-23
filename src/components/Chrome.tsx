import { useEffect, useState } from "react";
import { SCENES, SCENE_COUNT_WORD, type SceneId } from "../data/scenes";
import { Wordmark } from "./Wordmark";
import { foley } from "../audio/foley";
import { GiftGlyph } from "../scenes/Ending";

const BRANCH_COLOR: Record<string, string> = {
  Entry: "#F3EFE6", Career: "#F5D08A", Reports: "#7FD3E6", Builds: "#E0B15A", "A love story": "#A3221C", "Now building": "#7FD3E6", Ending: "#E0B15A",
};

const MENU: { label: string; id: SceneId; scenes: SceneId[] }[] = [
  { label: "Experience", id: "career-start", scenes: ["career-start", "cignex", "reports"] },
  { label: "Work", id: "projects", scenes: ["projects"] },
  { label: "The Parallel Us", id: "parallel-us", scenes: ["parallel-us", "made-with-ai"] },
  { label: "Building", id: "copilot", scenes: ["copilot", "creative-intelligence", "studio", "friday", "builder"] },
  { label: "Contact", id: "contact", scenes: ["contact"] },
];

interface Props { current: SceneId; visited: Set<SceneId>; go: (id: SceneId) => void; hidden?: boolean }

export function Chrome({ current, visited, go, hidden }: Props) {
  const [open, setOpen] = useState(false);
  const [sound, setSound] = useState(false);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  const toggleSound = () => { const n = !sound; setSound(n); foley.setEnabled(n); };

  return (
    <>
      <header className={"fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-4 px-5 sm:px-8 md:px-[2.6vw] h-16 bg-night/70 backdrop-blur-md border-b border-white/5 transition-opacity duration-700 " + (hidden ? "opacity-0 pointer-events-none" : "opacity-100")}>
        <button onClick={() => { foley.play("click"); go("thinker"); }} className="text-[22px] md:text-[24px] leading-none cursor-pointer hover:opacity-80 transition-opacity" aria-label="Anythink/g AI: back to the start">
          <Wordmark />
        </button>
        <nav aria-label="Menu" className="hidden lg:flex items-center gap-1">
          {MENU.map((m) => {
            const active = m.scenes.includes(current);
            return (
              <button key={m.id} onClick={() => { foley.play("click"); go(m.id); }} aria-current={active ? "page" : undefined}
                className={"relative h-9 px-3 text-[13px] tracking-[0.02em] cursor-pointer transition-colors " + (active ? "text-[#F5D08A]" : "text-paper/75 hover:text-paper")}>
                {m.label}
                <span aria-hidden className={"absolute left-3 right-3 bottom-1 h-px bg-gold transition-transform duration-500 origin-left " + (active ? "scale-x-100" : "scale-x-0")} />
              </button>
            );
          })}
        </nav>
        <nav aria-label="Menu" className="lg:hidden absolute left-0 right-0 top-16 flex items-center justify-between gap-0.5 overflow-x-auto px-3 h-10 bg-night/70 backdrop-blur-md border-b border-white/5">
          {MENU.map((m) => {
            const active = m.scenes.includes(current);
            return (
              <button key={m.id} onClick={() => { foley.play("click"); go(m.id); }} aria-current={active ? "page" : undefined}
                className={"relative h-8 shrink-0 px-1.5 text-[12px] whitespace-nowrap cursor-pointer transition-colors " + (active ? "text-[#F5D08A]" : "text-paper/75 hover:text-paper")}>
                {m.label}
                <span aria-hidden className={"absolute left-1.5 right-1.5 bottom-0.5 h-px bg-gold transition-transform duration-500 origin-left " + (active ? "scale-x-100" : "scale-x-0")} />
              </button>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          {current !== "gift" && (
            <button onClick={() => { foley.play("click"); go("gift"); }} aria-label="Free AI skills pack: jump to the gift"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-gold/50 bg-gold/10 px-3 text-[12px] uppercase tracking-[0.12em] text-[#F5D08A] backdrop-blur cursor-pointer transition-colors hover:border-gold hover:bg-gold/20 hover:text-paper">
              <GiftGlyph /><span className="max-[400px]:hidden">Free pack</span>
            </button>
          )}
          <button onClick={toggleSound} aria-pressed={sound} className="btn btn-ghost !h-9 !px-3.5 !text-[12px] tracking-[0.12em] uppercase" aria-label={sound ? "Sound on. Turn sound off" : "Sound off. Turn sound on"}>
            <SoundGlyph on={sound} /> <span className="hidden sm:inline">Sound</span>
          </button>
          <button onClick={() => { foley.play("click"); setOpen(true); }} className="btn btn-ghost !h-9 !px-3.5 !text-[12px] tracking-[0.12em] uppercase" aria-haspopup="dialog">
            <span className="grid grid-cols-2 gap-[3px]" aria-hidden>{[0, 1, 2, 3].map((i) => <span key={i} className="block h-[4px] w-[4px] rounded-full bg-current" />)}</span>
            Index
          </button>
        </div>
      </header>

      {/* story thread */}
      <nav aria-label="Story thread" className={"fixed inset-x-0 bottom-0 z-30 h-14 md:h-16 flex items-center justify-center px-6 transition-opacity duration-700 " + (hidden ? "opacity-0 pointer-events-none" : "opacity-100")}>
        <ol className="flex items-center gap-1 sm:gap-1.5">
          {SCENES.map((s) => {
            const active = s.id === current;
            const seen = visited.has(s.id);
            const c = BRANCH_COLOR[s.branch];
            return (
              <li key={s.id} className="group relative">
                <button onClick={() => go(s.id)} aria-label={`${s.f} ${s.title}${active ? " (current)" : seen ? " (visited)" : ""}`} aria-current={active ? "step" : undefined}
                  className="flex h-8 items-center cursor-pointer px-[3px]">
                  <span className="block h-[3px] rounded-full transition-all duration-700"
                    style={{ width: active ? 34 : seen ? 16 : 10, background: active ? c : seen ? c : "rgba(163,156,145,0.28)", opacity: active ? 1 : seen ? 0.75 : 1, boxShadow: active ? `0 0 12px ${c}` : "none" }} />
                </button>
                <span className="pointer-events-none absolute bottom-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-night/80 px-2.5 py-1 text-[11px] text-paper opacity-0 transition-opacity group-hover:opacity-100 max-sm:hidden">
                  {s.f} · {s.title}
                </span>
              </li>
            );
          })}
        </ol>
      </nav>

      {open && <IndexOverlay current={current} visited={visited} onPick={(id) => { setOpen(false); go(id); }} onClose={() => setOpen(false)} />}
    </>
  );
}

function SoundGlyph({ on }: { on: boolean }) {
  return (
    <span className="flex items-end gap-[2px] h-3" aria-hidden>
      {[0.5, 1, 0.7, 0.9].map((h, i) => (
        <span key={i} className="block w-[2px] rounded-full bg-current" style={{ height: on ? `${h * 100}%` : "2px", transition: "height .4s", animation: on ? `floaty ${0.6 + i * 0.15}s ease-in-out infinite` : undefined }} />
      ))}
    </span>
  );
}

function IndexOverlay({ current, visited, onPick, onClose }: { current: SceneId; visited: Set<SceneId>; onPick: (id: SceneId) => void; onClose: () => void }) {
  return (
    <div role="dialog" aria-modal="true" aria-label="Scene index" className="fixed inset-0 z-50 bg-night/85 backdrop-blur-xl scene-enter overflow-y-auto" onClick={onClose}>
      <div className="mx-auto max-w-6xl px-5 sm:px-8 py-20 md:py-24" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-end justify-between gap-6 mb-8 md:mb-12">
          <div>
            <div className="eyebrow mb-3">Index · {SCENE_COUNT_WORD} scenes</div>
            <h2 className="headline !text-[clamp(2rem,4vw,3.4rem)]">Every scene, <span className="accent">one</span> thought.</h2>
          </div>
          <button onClick={onClose} className="btn btn-ghost !h-10" autoFocus>Close</button>
        </div>
        <ol className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {SCENES.map((s) => (
            <li key={s.id}>
              <button onClick={() => onPick(s.id)} className={"glass group w-full text-left rounded-2xl px-4 py-3.5 md:py-4 flex items-start gap-4 cursor-pointer transition-all duration-500 hover:-translate-y-0.5 hover:border-[color:var(--accent)] " + (s.id === current ? "!border-gold/70" : "")}>
                <span className="font-display text-[13px] text-ash pt-0.5 w-8">{s.f}</span>
                <span className="flex-1">
                  <span className="block font-display text-[16px] text-paper leading-tight">{s.title}</span>
                  <span className="block text-[12px] text-ash mt-1">{s.branch} · /#{s.id}</span>
                </span>
                <span className={"mt-1.5 h-2 w-2 rounded-full " + (visited.has(s.id) ? "bg-gold shadow-[0_0_8px_#E0B15A]" : "bg-ash/30")} aria-label={visited.has(s.id) ? "visited" : "not visited"} />
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
