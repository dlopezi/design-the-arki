// PROTOTYPE variant C: "Epic game". Full-screen key art, bold imperative headline, chapters as a journey (Clash of Clans / Mini Metro style).
import { Logo, type LandingProps } from './landing.prototype';

const BOSSES = [4, 6, 8]; // levels that feel like a boss fight (flash sale, server goes down, Black Friday)
const MODES = [
  { name: 'Guided', tone: 'guided', what: 'Learn the idea' },
  { name: 'Normal', tone: 'normal', what: 'Finish the design' },
  { name: 'Hard', tone: 'hard', what: 'Fix what is broken' },
  { name: 'God', tone: 'god', what: 'Empty canvas' },
];
const CHAPTERS = ['Core', 'Async', 'Data scale', 'Edge'];

/** A night skyline of server racks with traffic streaking between them. */
function Skyline() {
  const towers = [60, 120, 90, 160, 110, 200, 140, 95, 175, 125, 80, 150];
  return (
    <svg className="lp-c-sky" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {towers.map((h, i) => (
        <g key={i}>
          <rect x={i * 100 + 10} y={300 - h} width="70" height={h} rx="4" className="tower" />
          {Array.from({ length: Math.floor(h / 22) }, (_, k) => <rect key={k} x={i * 100 + 20} y={300 - h + 10 + k * 22} width="50" height="6" rx="2" className={`led ${(i + k) % 5 === 0 ? 'hot' : ''}`} />)}
        </g>
      ))}
      {[0, 1, 2, 3, 4].map(i => (
        <circle key={i} r="4" className="streak">
          <animateMotion dur={`${2.4 + i * 0.5}s`} begin={`${i * 0.6}s`} repeatCount="indefinite" path={`M -20 ${120 + i * 25} C 300 ${60 + i * 20}, 800 ${180 - i * 15}, 1220 ${100 + i * 20}`} />
        </circle>
      ))}
    </svg>
  );
}

export function LandingEpic({ playHref, playLabel, mapHref, levels, starsEarned, maxStars, returning }: LandingProps) {
  return (
    <div className="lp lp-c">
      <header className="lp-bar"><Logo />{returning && <span className="lp-c-stars">★ {starsEarned} / {maxStars}</span>}</header>

      <main className="lp-c-hero">
        <Skyline />
        <div className="lp-c-copy">
          <h1>Survive the<br />traffic spike</h1>
          <p>Build architectures that hold under fire. Scale out, cache, and keep the bill low while thousands of requests hit your servers.</p>
          <a className="lp-c-play" href={playHref}>▶ {returning ? playLabel : 'Play now'}</a>
          <span className="lp-muted">Free · in your browser · no sign-up</span>
        </div>
      </main>

      <section className="lp-c-journey" aria-label="The journey">
        <h2>Your journey</h2>
        <ol className="lp-c-road">
          {CHAPTERS.map((c, i) => <li key={c} className={i === 0 ? 'open' : 'soon'}><span>{i === 0 ? '▶' : '🔒'}</span><b>Chapter {i + 1}</b>{c}{i > 0 && <em>coming soon</em>}</li>)}
        </ol>
      </section>

      <section className="lp-c-bosses" aria-label="Boss levels">
        <h2>Boss levels</h2>
        <div className="lp-c-cards">
          {BOSSES.map(n => levels[n - 1]).filter(Boolean).map(l => (
            <article key={l!.number}><span className="lp-eyebrow">Level {l!.number}</span><h3>{l!.title}</h3><p>{l!.brief}</p></article>
          ))}
        </div>
      </section>

      <section className="lp-c-modes" aria-label="Choose your challenge">
        <h2>Choose your challenge</h2>
        <div className="lp-c-badges">
          {MODES.map(m => <div key={m.name} className={`badge-${m.tone}`}><span className="disc">{m.name[0]}</span><b>{m.name}</b><small>{m.what}</small></div>)}
        </div>
      </section>

      <footer className="lp-foot"><a className="lp-c-play" href={playHref}>▶ {returning ? playLabel : 'Play now'}</a><a href={mapHref}>All levels</a></footer>
    </div>
  );
}
