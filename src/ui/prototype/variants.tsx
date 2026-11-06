// PROTOTYPE: three icon styles for components, picked with ?variant=A|B|C. Throwaway; see prototype/component-icons branch.
import { useSyncExternalStore, type CSSProperties, type DragEvent } from 'react';
import { catalog } from '../../catalog/catalog';
import { en as t } from '../../i18n/en';
import { ALL_TYPES, Character, Glyph, moodOf, NAMES, roleOf } from './icons';
import './prototype.css';

export type Variant = 'A' | 'B' | 'C';
export const VARIANTS: { key: Variant; name: string }[] = [
  { key: 'A', name: 'Cartas de color' },
  { key: 'B', name: 'Iconos de línea' },
  { key: 'C', name: 'Personajes con cara' },
];

const EVENT = 'proto-variant';
const read = (): Variant | null => {
  if (!import.meta.env.DEV && !import.meta.env.VITE_PROTOTYPE) return null;
  const v = new URLSearchParams(window.location.search).get('variant')?.toUpperCase();
  return v === 'A' || v === 'B' || v === 'C' ? v : null;
};
const subscribe = (cb: () => void) => { window.addEventListener(EVENT, cb); window.addEventListener('popstate', cb); return () => { window.removeEventListener(EVENT, cb); window.removeEventListener('popstate', cb); }; };
export const useVariant = () => useSyncExternalStore(subscribe, read);
export function setVariant(v: Variant) {
  const url = new URL(window.location.href);
  url.searchParams.set('variant', v);
  window.history.replaceState(null, '', url);
  window.dispatchEvent(new Event(EVENT));
}

const nameOf = (type: string) => t.componentTypes[type] ?? NAMES[type] ?? type;

type HotbarProps = { types: string[]; onAdd: (type: string) => void; dragType: string };
const dragProps = (type: string, onAdd: (type: string) => void, dragType: string) => ({
  draggable: true,
  onClick: () => onAdd(type),
  onDragStart: (e: DragEvent) => { e.dataTransfer.setData(dragType, type); e.dataTransfer.effectAllowed = 'copy'; },
});

/** A: seed-packet cards with a big icon on the role colour and the cost on a band. */
function HotbarA({ types, onAdd, dragType }: HotbarProps) {
  return (
    <div className="hotbar va-bar" role="toolbar" aria-label={t.components}>
      {types.map((type, i) => (
        <button key={type} className="va-card" style={{ '--role': roleOf(type).color } as CSSProperties}
          aria-label={t.hotbarItem(i + 1, nameOf(type), catalog[type]!.monthlyCost)} {...dragProps(type, onAdd, dragType)}>
          <kbd aria-hidden="true">{i + 1}</kbd>
          <span className="va-art"><Glyph type={type} size={30} stroke={2} /></span>
          <span className="va-name">{nameOf(type)}</span>
          <span className="va-cost">${catalog[type]!.monthlyCost}</span>
        </button>
      ))}
    </div>
  );
}

/** B: low chips in one row; thin icon next to the name. */
function HotbarB({ types, onAdd, dragType }: HotbarProps) {
  return (
    <div className="hotbar vb-bar" role="toolbar" aria-label={t.components}>
      {types.map((type, i) => (
        <button key={type} className="vb-chip" aria-label={t.hotbarItem(i + 1, nameOf(type), catalog[type]!.monthlyCost)} {...dragProps(type, onAdd, dragType)}>
          <kbd aria-hidden="true">{i + 1}</kbd>
          <Glyph type={type} size={20} />
          <span>{nameOf(type)}</span>
          <small>${catalog[type]!.monthlyCost}</small>
        </button>
      ))}
    </div>
  );
}

/** C: characters standing on a shelf, the price on a coin below each one. */
function HotbarC({ types, onAdd, dragType }: HotbarProps) {
  return (
    <div className="hotbar vc-bar" role="toolbar" aria-label={t.components}>
      {types.map((type, i) => (
        <button key={type} className="vc-slot" aria-label={t.hotbarItem(i + 1, nameOf(type), catalog[type]!.monthlyCost)} {...dragProps(type, onAdd, dragType)}>
          <kbd aria-hidden="true">{i + 1}</kbd>
          <Character type={type} size={44} />
          <span className="vc-coin">${catalog[type]!.monthlyCost}</span>
          <span className="vc-name">{nameOf(type)}</span>
        </button>
      ))}
    </div>
  );
}

export function VariantHotbar({ variant, ...props }: HotbarProps & { variant: Variant }) {
  return variant === 'A' ? <HotbarA {...props} /> : variant === 'B' ? <HotbarB {...props} /> : <HotbarC {...props} />;
}

/** The icon drawn at the left of a component or instance on the diagram. */
export function NodeIcon({ variant, type, load, down = false, small = false }: { variant: Variant; type: string; load: number | null; down?: boolean; small?: boolean }) {
  if (variant === 'A') {
    return (
      <span className={`va-badge ${small ? 'small' : ''}`} style={{ '--role': down ? '#5b6577' : roleOf(type).color } as CSSProperties}>
        <Glyph type={type} size={small ? 16 : 24} stroke={2} />
      </span>
    );
  }
  if (variant === 'B') return <span className="vb-icon"><Glyph type={type} size={small ? 15 : 18} /></span>;
  return <span className="vc-node"><Character type={type} mood={moodOf(load, down)} size={small ? 32 : 44} /></span>;
}

/** Every planned component type in the current style, grouped by role, to judge the whole family. */
export function IconSheet({ variant, onClose }: { variant: Variant; onClose: () => void }) {
  const roles = [...new Set(ALL_TYPES.map(type => roleOf(type).name))];
  return (
    <div className="proto-sheet-backdrop" onClick={onClose}>
      <div className={`proto-sheet v-${variant}`} role="dialog" aria-label="Todos los iconos" onClick={e => e.stopPropagation()}>
        <header><strong>Todos los iconos · {VARIANTS.find(v => v.key === variant)!.name}</strong><button onClick={onClose} aria-label="Cerrar">×</button></header>
        {roles.map(role => (
          <section key={role}>
            <h3>{role}</h3>
            <div className="proto-sheet-row">
              {ALL_TYPES.filter(type => roleOf(type).name === role).map(type => (
                <div key={type} className="proto-sheet-item">
                  {variant === 'A' && <span className="va-card static" style={{ '--role': roleOf(type).color } as CSSProperties}>
                    <span className="va-art"><Glyph type={type} size={30} stroke={2} /></span><span className="va-name">{nameOf(type)}</span>
                    <span className="va-cost">{catalog[type] ? `$${catalog[type]!.monthlyCost}` : type === 'client' ? '—' : 'pronto'}</span></span>}
                  {variant === 'B' && <span className="vb-chip static"><Glyph type={type} size={20} /><span>{nameOf(type)}</span></span>}
                  {variant === 'C' && <><Character type={type} size={52} /><span className="vc-name">{nameOf(type)}</span></>}
                </div>
              ))}
            </div>
          </section>
        ))}
        {variant === 'C' && (
          <section>
            <h3>Caras según la carga</h3>
            <div className="proto-sheet-row">
              {(['calm', 'busy', 'stressed', 'down'] as const).map((mood, i) => (
                <div key={mood} className="proto-sheet-item"><Character type="appServer" mood={mood} size={52} />
                  <span className="vc-name">{['Libre (<70 %)', 'Ocupado (70–90 %)', 'Saturado (≥90 %)', 'Caído'][i]}</span></div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
