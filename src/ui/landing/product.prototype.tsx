// PROTOTYPE variant B: "Product page". Long, calm page that explains everything (Codewars / Exercism style).
import { Logo, MiniDiagram, type LandingProps } from './landing.prototype';

const CHAPTERS = [
  { name: 'Core', what: 'Load balancing, scaling out and up, caching, database tiers, failures', status: 'Available' },
  { name: 'Async', what: 'Message queues, workers, pub/sub', status: 'Next update' },
  { name: 'Data scale', what: 'Read replicas, sharding, object storage', status: 'Planned' },
  { name: 'Edge & network', what: 'CDN, API gateway, rate limiting, multi-region', status: 'Planned' },
];

const MODES = [
  { name: 'Guided', what: 'The design is almost done. One idea per level.' },
  { name: 'Normal', what: 'Start from a partial design. Hints only after a failed run.' },
  { name: 'Hard', what: 'The design is broken. Find out why and fix it.' },
  { name: 'God', what: 'Empty canvas. No hints. Just the requirements.' },
];

function Shot({ children, caption }: { children: React.ReactNode; caption: string }) {
  return <figure className="lp-shot"><div className="lp-shot-frame">{children}</div><figcaption>{caption}</figcaption></figure>;
}

export function LandingProduct({ playHref, playLabel, mapHref, levels }: LandingProps) {
  return (
    <div className="lp lp-b">
      <header className="lp-bar">
        <Logo />
        <nav><a href="#lp-how">How it works</a><a href="#lp-levels">Levels</a><a href="#lp-faq">FAQ</a></nav>
        <a className="lp-btn small" href={playHref}>Play</a>
      </header>

      <main className="lp-b-hero">
        <div>
          <h1>Practise system design by building it.</h1>
          <p className="lp-lead">archi-game is a browser puzzle game for developers preparing for system-design interviews. Each level gives you traffic and requirements. You design the architecture, run a simulation, and see if it holds.</p>
          <div className="lp-cta-row">
            <a className="lp-btn" href={playHref}>▶ {playLabel}</a>
            <a className="lp-btn ghost" href="#lp-how">How it works</a>
          </div>
          <p className="lp-muted">Free · no account · progress saved in your browser</p>
        </div>
        <Shot caption="Level 2: a load balancer spreads 300 req/s across two app servers.">
          <MiniDiagram instances={2} rps={300} load={0.75} lb />
        </Shot>
      </main>

      <section className="lp-b-stats" aria-label="In numbers">
        <div><b>{levels.length}</b><span>levels in chapter 1</span></div>
        <div><b>4</b><span>difficulty modes</span></div>
        <div><b>6</b><span>component types</span></div>
        <div><b>0</b><span>sign-ups needed</span></div>
      </section>

      <section id="lp-how" className="lp-b-rows" aria-label="How it works">
        <h2>How it works</h2>
        <div className="lp-row"><div><span className="lp-step">1</span><h3>Read the brief</h3><p>Each level is a small story: a shop opens, a newsletter brings a spike, a server dies. It sets the traffic, a latency and error limit, and a monthly budget.</p></div>
          <Shot caption="Requirements as a checklist"><ul className="lp-check"><li>✓ p95 latency ≤ 200 ms</li><li>✓ Errors ≤ 1.0%</li><li>✓ Cost ≤ $200/month</li></ul></Shot></div>
        <div className="lp-row rev"><div><span className="lp-step">2</span><h3>Build the design</h3><p>Drag components onto the canvas and connect them. Every instance is a real node with its own size, cost and load.</p></div>
          <Shot caption="One app server, one database"><MiniDiagram instances={1} rps={50} load={0.27} lb={false} /></Shot></div>
        <div className="lp-row"><div><span className="lp-step">3</span><h3>Run the traffic</h3><p>Press Play. Requests travel along the connections. Charts show latency and errors, and the bottleneck turns red with a hint that names the idea.</p></div>
          <Shot caption="Too much traffic for one server"><MiniDiagram instances={1} rps={400} load={2} lb={false} /></Shot></div>
        <div className="lp-row rev"><div><span className="lp-step">4</span><h3>Earn stars</h3><p>Passing earns one star. Doing it for less money earns up to three. Then try the next mode.</p></div>
          <Shot caption="The report card"><div className="lp-stars">★★★</div><p className="lp-ok">Level passed</p></Shot></div>
      </section>

      <section id="lp-levels" className="lp-b-chapters" aria-label="What you'll practise">
        <h2>What you'll practise</h2>
        <div className="lp-b-grid">
          {CHAPTERS.map((c, i) => (
            <article key={c.name} className={i === 0 ? 'on' : ''}>
              <span className="lp-eyebrow">Chapter {i + 1} · {c.status}</span><h3>{c.name}</h3><p>{c.what}</p>
              {i === 0 && <ol>{levels.map(l => <li key={l.number}>{l.title}</li>)}</ol>}
            </article>
          ))}
        </div>
        <h2>Play your way</h2>
        <div className="lp-b-modes">{MODES.map(m => <div key={m.name}><b>{m.name}</b><p>{m.what}</p></div>)}</div>
      </section>

      <section id="lp-faq" className="lp-b-faq" aria-label="FAQ">
        <h2>Questions</h2>
        <details><summary>Is it free?</summary><p>Yes. No account and no payment.</p></details>
        <details><summary>Where is my progress saved?</summary><p>In this browser only. Clearing site data resets it.</p></details>
        <details><summary>Does it work on a phone?</summary><p>You can read this page anywhere. The game needs a computer screen and a mouse.</p></details>
        <details><summary>Is the simulation realistic?</summary><p>It is a simplified queueing model: each instance serves a few requests at once and queues the rest. The numbers are made to teach the ideas, not to size real servers.</p></details>
      </section>

      <footer className="lp-foot"><a className="lp-btn" href={playHref}>▶ Start playing</a><a href={mapHref}>All levels</a></footer>
    </div>
  );
}
