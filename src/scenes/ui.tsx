import type { ReactNode } from "react";
import { foley } from "../audio/foley";

export function Btn({ children, onClick, variant = "solid", className = "", sound = "plop" }:
  { children: ReactNode; onClick: () => void; variant?: "solid" | "ghost"; className?: string; sound?: "plop" | "click" | "swell" | "pour" }) {
  return (
    <button type="button" className={`btn btn-${variant} ${className}`} onClick={() => { foley.play(sound); onClick(); }}>
      {variant === "solid" && <span className="drop" aria-hidden />}
      {children}
    </button>
  );
}

export function ExtLink({ href, children, className = "btn btn-ghost" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className} onClick={() => foley.play("click")}>
      {children}
      <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden className="opacity-70"><path d="M3 9L9 3M4 3h5v5" stroke="currentColor" strokeWidth="1.3" fill="none" /></svg>
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

export function Actions({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2.5 md:gap-3 pt-1">{children}</div>;
}

/** A floating gold droplet (CSS only) */
export function Droplet({ size = 22, className = "", style }: { size?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <span aria-hidden className={"block " + className}
      style={{
        width: size, height: size * 1.32,
        borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%",
        background: "radial-gradient(circle at 35% 62%, #fff6d8 0 8%, #f5cf7c 22%, #E0B15A 46%, #8a5a17 88%)",
        boxShadow: "0 0 18px 4px rgba(224,177,90,0.55), 0 0 60px 12px rgba(224,177,90,0.25), inset -3px -4px 8px rgba(0,0,0,0.35)",
        ...style,
      }} />
  );
}
