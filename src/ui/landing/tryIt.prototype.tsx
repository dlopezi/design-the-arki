// PROTOTYPE variant A: "Try it here". The hero is a tiny playable simulation; the page is short.
import { useState } from 'react';
import { Logo, MiniDiagram, type LandingProps } from './landing.prototype';

const PER_INSTANCE = 200; // req/s one medium app server handles (level 2's brief)

export function LandingTryIt({ playHref, playLabel, mapHref, returning }: LandingProps) {
  const [rps, setRps] = useState(300);
  const [instances, setInstances] = useState(1);
  const load = rps / (instances * PER_INSTANCE);
  const p95 = load >= 1 ? 1000 : Math.round(20 / (1 - Math.min(load, 0.98)) + 15);
  const errors = load > 1 ? Math.round((1 - 1 / load) * 100) : 0;
  const cost = 50 + instances * 40 + (instances > 1 ? 20 : 0);
  const ok = load < 0.8;

  return (
    <div className="lp lp-a">
      <header className="lp-bar"><Logo /><a className="lp-btn small ghost" href={mapHref}>{returning ? 'Your levels' : 'All levels'}</a></header>

      <main className="lp-a-hero">
        <h1>Watch your system break.<br /><span>Then fix it.</span></h1>
        <p className="lp-lead">A puzzle game for system-design interviews. Build an architecture, send real traffic through it, and keep it fast and cheap.</p>

        <section className="lp-a-sim" aria-label="Try it: a tiny simulation">
          <div className="lp-a-sim-head">
            <span className="lp-eyebrow">Try it here</span>
            <span className={`lp-verdict ${ok ? 'ok' : 'bad'}`} aria-live="polite">{ok ? '✓ Your system holds' : `✗ app server overloaded: ${errors ? `${errors}% errors` : 'too slow'}`}</span>
          </div>
          <MiniDiagram instances={instances} rps={rps} load={load} lb={instances > 1} />
          <div className="lp-a-controls">
            <label>Traffic <b>{rps} req/s</b>
              <input type="range" min={50} max={700} step={50} value={rps} onChange={e => setRps(+e.target.value)} />
            </label>
            <div className="lp-a-inst">
              <span>App servers</span>
              <button onClick={() => setInstances(i => Math.max(1, i - 1))} aria-label="Remove an instance">−</button>
              <b>{instances}</b>
              <button onClick={() => setInstances(i => Math.min(4, i + 1))} aria-label="Add an instance">+</button>
            </div>
          </div>
          <dl className="lp-a-stats">
            <div><dt>p95 latency</dt><dd className={p95 > 200 ? 'bad' : ''}>{p95 >= 1000 ? '> 1 s' : `${p95} ms`}</dd></div>
            <div><dt>Errors</dt><dd className={errors > 1 ? 'bad' : ''}>{errors}%</dd></div>
            <div><dt>Monthly cost</dt><dd>${cost}</dd></div>
          </dl>
          <p className="lp-a-tip">{ok ? (instances > 1 ? 'A load balancer now spreads the traffic. In the game, fewer servers means more stars.' : 'Now drag the traffic up.') : 'Add an app server to share the load.'}</p>
        </section>

        <div className="lp-cta-row">
          <a className="lp-btn" href={playHref}>▶ {playLabel}</a>
          <span className="lp-muted">Free · no sign-up · runs in your browser</span>
        </div>
      </main>

      <section className="lp-a-steps" aria-label="How it works">
        <div><b>1 · Build</b><p>Place load balancers, app servers, caches and databases. Connect them.</p></div>
        <div><b>2 · Run</b><p>Press Play. Traffic flows; charts show latency, errors and the bottleneck.</p></div>
        <div><b>3 · Earn stars</b><p>Pass the requirements. Spend less per month for more stars.</p></div>
      </section>

      <footer className="lp-foot"><a className="lp-btn" href={playHref}>▶ {playLabel}</a><span className="lp-muted">Best played on a computer.</span></footer>
    </div>
  );
}
