import type { ReactNode } from "react";
import type { Scene } from "../data/scenes";

export function Headline({ text, accent, className = "" }: { text: string; accent?: string; className?: string }) {
  if (!accent || !text.includes(accent)) return <h1 className={"headline " + className}>{text}</h1>;
  const i = text.indexOf(accent);
  return (
    <h1 className={"headline " + className}>
      {text.slice(0, i)}<span className="accent">{accent}</span>{text.slice(i + accent.length)}
    </h1>
  );
}

interface Props {
  scene: Scene;
  children?: ReactNode; // lines + actions under the headline
  stage?: ReactNode; // interactive visual in the right two-thirds
  textClass?: string;
  stageClass?: string;
  headlineClass?: string;
}

/**
 * 100dvh, no scroll. Desktop: text in the left third, living stage in the right two-thirds.
 * Mobile: stage on top, text anchored at the bottom.
 */
export function SceneLayout({ scene, children, stage, textClass = "", stageClass = "", headlineClass = "" }: Props) {
  return (
    <div className="absolute inset-0 flex flex-col md:grid md:grid-cols-[minmax(0,37%)_minmax(0,1fr)] pt-[104px] lg:pt-16 pb-14 md:pb-16">
      <div className={"order-2 md:order-1 relative z-10 flex flex-col justify-end md:justify-center gap-4 md:gap-6 px-5 sm:px-8 md:pl-[5.5vw] md:pr-4 " + textClass}>
        <div className="eyebrow rise" style={{ animationDelay: "0.15s" }}>{scene.eyebrow}</div>
        <Headline text={scene.headline} accent={scene.accent} className={"rise " + headlineClass} />
        <div className="rise flex flex-col gap-4 md:gap-5" style={{ animationDelay: "0.35s" }}>{children}</div>
      </div>
      <div className={"order-1 md:order-2 relative flex-1 min-h-0 " + stageClass}>{stage}</div>
    </div>
  );
}

export function Lines({ lines, max = 3 }: { lines: string[]; max?: number }) {
  return (
    <div className="flex flex-col gap-2.5 max-w-[34rem]">
      {lines.slice(0, max).map((l) => <p key={l} className="lede">{l}</p>)}
    </div>
  );
}
