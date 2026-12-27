import parallelUs from './assets/parallel-us.jpg';

export default function Insights() {
  return (
    <>
<section id="insights"><div className="wrap"><div className="section-head reveal"><div><div className="eyebrow">{"05 — Insights & Stories"}</div><h2>Stories from<br /><em>our creative world.</em></h2></div><p>Explore the stories and ideas coming from our founder and the wider Anythink/g AI community.</p></div><div className="insights-grid"><a className="insight reveal" href="https://www.youtube.com/@theparallelus" target="_blank" rel="noopener"><img src={parallelUs} alt="Scene from The Parallel Us" loading="lazy" /><span className="play" aria-hidden="true">▶</span><div className="insight-body"><span className="mono">YouTube series · The Parallel Us</span><h3>Two people. One childhood.<br />Different lives.</h3><p>A cinematic Indian romantic drama about first connections, missed chances and the passage of time.</p><span className="textlink">{"Watch The Parallel Us "}<span>↗</span></span></div></a><div className="insight-side"><a className="insight-small reveal" href="https://www.youtube.com/watch?v=WWgrFGLodHE" target="_blank" rel="noopener"><span className="mono">Featured episode</span><div><h3>The Parallel Us<br />Episode 1</h3><p>Watch the first full episode on YouTube.</p></div><span className="textlink">{"Watch episode "}<span>↗</span></span></a><a className="insight-small reveal" href="https://linkedin.com/in/shyamgor" target="_blank" rel="noopener"><span className="mono">Founder’s perspective</span><div><h3>Building AI in public</h3><p>Follow Shyam Gor on LinkedIn for updates on his work in AI and recruitment.</p></div><span className="textlink">{"Follow on LinkedIn "}<span>↗</span></span></a></div></div></div></section>
    </>
  );
}
