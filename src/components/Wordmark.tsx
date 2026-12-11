import { BRAND } from "../config/brand";

export function Wordmark({ className = "", flash = false }: { className?: string; flash?: boolean }) {
  return (
    <span className={"font-serif italic tracking-[-0.01em] text-paper " + className} aria-label={BRAND.name}>
      <span aria-hidden>{BRAND.before}</span>
      <span aria-hidden className={"text-gold font-serif px-[0.04em] " + (flash ? "slash-flash" : "")} style={{ color: "#E0B15A" }}>{BRAND.slash}</span>
      <span aria-hidden>{BRAND.after.replace(" ", "\u00A0")}</span>
    </span>
  );
}
