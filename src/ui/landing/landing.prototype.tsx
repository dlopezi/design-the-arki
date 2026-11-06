// PROTOTYPE: three landing-page directions, switchable with ?landing=A|B|C and a floating bar.
// Question: what should the first page a new visitor sees look like? Research: .scratch/landing-page/research.md
// Throwaway: the winner gets rewritten properly; this folder then leaves main (kept on branch prototype/landing-page).
import { useEffect, useState } from 'react';
import type { LevelDefinition } from '../../levels/levels';
import type { Progress } from '../../progress/progress';
import { LandingTryIt } from './tryIt.prototype';
import { LandingProduct } from './product.prototype';
import { LandingEpic } from './epic.prototype';
import './landing.prototype.css';

export type LandingProps = {
  /** Where the main button goes: level 1 in guided mode for a new player, the next open level for a returning one. */
  playHref: string; playLabel: string; returning: boolean;
  /** The level map (today's home screen). */
  mapHref: string;
  levels: { number: number; title: string; brief: string }[];
  starsEarned: number; maxStars: number;
};

function landingModel(levels: LevelDefinition[], progress: Progress): LandingProps {
  const passed = levels.filter(l => (progress.levels[l.id]?.bestStars ?? 0) > 0);
  const next = levels.find(l => !(progress.levels[l.id]?.bestStars));
  const returning = passed.length > 0;
  return {
    returning,
    playHref: returning ? `./#${next?.id ?? ''}` : `./#${levels[0]?.id}/guided`,
    playLabel: returning ? `Continue: level ${levels.indexOf(next ?? levels[0]!) + 1}` : 'Play level 1',
    mapHref: './',
    levels: levels.map((l, i) => ({ number: i + 1, title: l.title, brief: l.brief })),
    starsEarned: levels.reduce((s, l) => s + (progress.levels[l.id]?.bestStars ?? 0), 0),
    maxStars: levels.reduce((s, l) => s + 1 + l.starCostThresholds.length, 0),
  };
}

const VARIANTS = [
  { key: 'A', name: 'Try it here', C: LandingTryIt },
  { key: 'B', name: 'Product page', C: LandingProduct },
  { key: 'C', name: 'Epic game', C: LandingEpic },
];

export const landingVariant = () => new URLSearchParams(location.search).get('landing');

/** Renders the chosen landing variant plus the floating switcher. */
export function LandingPrototype({ levels, progress }: { levels: LevelDefinition[]; progress: Progress }) {
  const [key, setKey] = useState((landingVariant() ?? 'A').toUpperCase());
  const index = Math.max(0, VARIANTS.findIndex(v => v.key === key));
  const go = (d: number) => {
    const next = VARIANTS[(index + d + VARIANTS.length) % VARIANTS.length]!.key;
    const url = new URL(location.href);
    url.searchParams.set('landing', next);
    history.replaceState(null, '', url);
    setKey(next);
    document.querySelector('.lp')?.scrollTo(0, 0);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, [contenteditable]')) return;
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  const Variant = VARIANTS[index]!.C;
  return (
    <>
      <Variant {...landingModel(levels, progress)} />
      <div className="proto-switcher" role="group" aria-label="Prototype variants">
        <button onClick={() => go(-1)} aria-label="Previous variant">‹</button>
        <span><b>{VARIANTS[index]!.key}</b> · {VARIANTS[index]!.name}</span>
        <button onClick={() => go(1)} aria-label="Next variant">›</button>
      </div>
    </>
  );
}

/** A small C4-style diagram in the game's look, with requests travelling along the connections. */
export function MiniDiagram({ instances, rps, load, lb, className }: { instances: number; rps: number; load: number; lb: boolean; className?: string }) {
  const tone = load >= 1 ? 'bad' : load >= 0.75 ? 'warn' : 'ok';
  const appX = lb ? 330 : 250, dbX = 500;
  const gap = 58, H = Math.max(120, instances * gap + 40), c = H / 2, top = c - ((instances - 1) * gap) / 2;
  const apps = Array.from({ length: instances }, (_, i) => ({ y: top + i * gap, name: `app-${i + 1}` }));
  const edges: string[] = [];
  if (lb) {
    edges.push(`M 96 ${c} L 160 ${c}`);
    apps.forEach(a => edges.push(`M 240 ${c} C 280 ${c}, 280 ${a.y}, ${appX} ${a.y}`));
  } else {
    apps.forEach(a => edges.push(`M 96 ${c} C 160 ${c}, 180 ${a.y}, ${appX} ${a.y}`));
  }
  apps.forEach(a => edges.push(`M ${appX + 100} ${a.y} C ${appX + 130} ${a.y}, ${dbX - 30} ${c}, ${dbX} ${c}`));
  const dots = Math.max(1, Math.min(4, Math.round(rps / 100)));
  return (
    <svg className={`mini ${className ?? ''}`} viewBox={`0 0 620 ${H}`} role="img"
      aria-label={`Diagram: clients${lb ? ', a load balancer' : ''}, ${instances} app server instance${instances > 1 ? 's' : ''} and a database`}>
      {edges.map((d, i) => <path key={i} d={d} className="mini-edge" />)}
      {edges.map((d, i) => Array.from({ length: dots }, (_, k) => (
        <circle key={`${i}-${k}`} r="3.5" className={`mini-dot ${tone}`}>
          <animateMotion dur={`${1.6 - Math.min(0.8, rps / 1000)}s`} begin={`${(k / dots) * 1.4}s`} repeatCount="indefinite" path={d} />
        </circle>
      )))}
      <g className="mini-person"><circle cx="58" cy={c - 18} r="13" /><rect x="22" y={c - 2} width="74" height="34" rx="12" /><text x="59" y={c + 20}>Clients</text></g>
      {lb && <g className="mini-node"><rect x="160" y={c - 22} width="80" height="44" rx="8" /><text x="200" y={c - 3}>Load</text><text x="200" y={c + 12}>balancer</text></g>}
      {apps.map(a => (
        <g key={a.name} className={`mini-node ${tone}`}>
          <rect x={appX} y={a.y - 22} width="100" height="44" rx="8" />
          <text x={appX + 50} y={a.y - 3}>{a.name}</text>
          <text x={appX + 50} y={a.y + 13} className="mini-load">{Math.round(Math.min(load, 9.99) * 100)}% load</text>
        </g>
      ))}
      <g className="mini-node"><rect x={dbX} y={c - 22} width="96" height="44" rx="8" /><text x={dbX + 48} y={c - 3}>Database</text><text x={dbX + 48} y={c + 12} className="mini-load">PostgreSQL</text></g>
    </svg>
  );
}

export function Logo() {
  return <span className="lp-logo">archi-game</span>;
}
