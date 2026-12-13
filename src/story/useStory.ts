import { useCallback, useEffect, useState } from "react";
import { SCENES, isSceneId, sceneIndex, type SceneId } from "../data/scenes";

const VISITED_KEY = "anythink.visited.v2";

function readHash(): SceneId | null {
  const raw = window.location.hash.replace(/^#\/?/, "");
  const OLD: Record<string, string> = { ojas: "friday", crossroads: "thinker", "banaras-2005": "parallel-us", hiring: "copilot", services: "projects", free: "gift", "free-pack": "gift", pack: "gift", skills: "gift" }; // old links
  const h = OLD[raw] ?? raw;
  return isSceneId(h) ? h : null;
}

export function useStory() {
  const [current, setCurrent] = useState<SceneId>(() => readHash() ?? "prelude");
  const [visited, setVisited] = useState<Set<SceneId>>(() => {
    try { return new Set(JSON.parse(sessionStorage.getItem(VISITED_KEY) ?? "[]") as SceneId[]); } catch { return new Set(); }
  });

  useEffect(() => {
    if (!readHash()) history.replaceState(null, "", "#" + current);
    const onHash = () => { const h = readHash(); if (h) setCurrent(h); };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setVisited((v) => {
      if (v.has(current)) return v;
      const n = new Set(v); n.add(current);
      try { sessionStorage.setItem(VISITED_KEY, JSON.stringify([...n])); } catch { /* private mode */ }
      return n;
    });
    const s = SCENES[sceneIndex(current)];
    document.title = s.id === "prelude" ? "Anythink/g AI · Every click changes the story" : `${s.title} · Anythink/g AI`;
  }, [current]);

  const go = useCallback((id: SceneId) => {
    if (id === readHash()) return;
    window.location.hash = id; // pushes history so Back/Forward walk the story
  }, []);

  const step = useCallback((dir: 1 | -1) => {
    const i = sceneIndex(readHash() ?? "prelude");
    const n = Math.max(0, Math.min(SCENES.length - 1, i + dir));
    if (n !== i) go(SCENES[n].id);
  }, [go]);

  return { current, visited, go, step };
}
