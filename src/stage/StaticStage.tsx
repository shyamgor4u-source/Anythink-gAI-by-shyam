import { useEffect, useState } from "react";
import type { Scene } from "../data/scenes";
import { MOOD_LIGHT } from "./stageControl";
import { imagePoint } from "../lib/bus";
import { useViewport } from "../lib/useViewport";

/** Reduced-motion / no-WebGL still film: key frames with atmospheric light and crossfades. */
export default function StaticStage({ scene }: { scene: Scene }) {
  const vp = useViewport();
  const [layers, setLayers] = useState<Scene[]>([scene]);
  useEffect(() => {
    setLayers((l) => (l[l.length - 1].id === scene.id ? l : [...l.slice(-1), scene]));
  }, [scene]);
  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-night grain" aria-hidden>
      {layers.map((s, i) => {
        const light = MOOD_LIGHT[s.mood];
        const last = i === layers.length - 1;
        return (
          <div key={s.id + i} className="absolute inset-0" style={{ opacity: last ? 1 : 0, transition: "opacity 1.2s ease", animation: last ? "fadeIn 1.2s ease both" : undefined }}>
            {s.image && (
              (() => {
                const p = imagePoint(0, 0, vp.w, vp.h, s.focus ?? [0.5, 0.5], s.focusMobile);
                return <img src={s.image} alt="" className="absolute max-w-none"
                  style={{ left: p.x, top: p.y, height: p.s, width: p.s * 16 / 9, opacity: Math.max(0.35, s.imageAmount ?? 0.8),
                    maskImage: vp.portrait ? "linear-gradient(to bottom, transparent, #000 18%, #000 85%, transparent)" : undefined,
                    WebkitMaskImage: vp.portrait ? "linear-gradient(to bottom, transparent, #000 18%, #000 85%, transparent)" : undefined }} />;
              })()
            )}
            <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse 60% 55% at 66% 0%, ${light}33, transparent 70%), linear-gradient(to top, ${light}1f, transparent 40%)` }} />
            <div className="absolute inset-x-0 bottom-0 h-[38%]" style={{ background: `linear-gradient(to top, #070605, transparent), repeating-linear-gradient(180deg, ${light}10 0 1px, transparent 1px 9px)` }} />
          </div>
        );
      })}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,6,5,0.85),rgba(7,6,5,0.2)_45%,transparent)] max-md:bg-[linear-gradient(0deg,rgba(7,6,5,0.95),rgba(7,6,5,0.25)_55%,transparent)]" />
      <div className="absolute inset-0" style={{ boxShadow: "inset 0 0 200px 60px rgba(0,0,0,0.75)" }} />
      <style>{"@keyframes fadeIn{from{opacity:0}to{opacity:1}}"}</style>
    </div>
  );
}
