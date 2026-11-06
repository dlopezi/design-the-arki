// PROTOTYPE: floating variant switcher (dev only). Throwaway; see prototype/component-icons branch.
import { useEffect, useState } from 'react';
import { IconSheet, setVariant, useVariant, VARIANTS } from './variants';

export function PrototypeSwitcher() {
  const current = useVariant();
  const [sheet, setSheet] = useState(false);
  const i = Math.max(0, VARIANTS.findIndex(v => v.key === current));
  const go = (d: number) => setVariant(VARIANTS[(i + d + VARIANTS.length) % VARIANTS.length]!.key);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select, [contenteditable="true"]')) return;
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });
  if (!current) return null;
  return (
    <>
      <div className="proto-switcher">
        <button onClick={() => go(-1)} aria-label="Variante anterior">‹</button>
        <span><b>{VARIANTS[i]!.key}</b> · {VARIANTS[i]!.name}</span>
        <button onClick={() => go(1)} aria-label="Variante siguiente">›</button>
        <button onClick={() => setSheet(true)}>Ver todos</button>
      </div>
      {sheet && <IconSheet variant={current} onClose={() => setSheet(false)} />}
    </>
  );
}
