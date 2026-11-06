import { catalog } from '../catalog/catalog';
import { en as t } from '../i18n/en';
import { useVariant, VariantHotbar } from './prototype/variants'; // PROTOTYPE

export const DRAG_TYPE = 'application/x-archi-component';

/** Components the level allows, in order: click or tap, drag onto the canvas, or press 1–n (key numbers are hidden on touch screens). */
export function Hotbar({ types, onAdd }: { types: string[]; onAdd: (type: string) => void }) {
  const variant = useVariant(); // PROTOTYPE
  if (variant) return <VariantHotbar variant={variant} types={types} onAdd={onAdd} dragType={DRAG_TYPE} />;
  return (
    <div className="hotbar" role="toolbar" aria-label={t.components}>
      {types.map((type, i) => {
        const label = t.componentTypes[type] ?? type;
        const cost = catalog[type]!.monthlyCost;
        return (
          <button key={type} className="hot-tile" aria-label={t.hotbarItem(i + 1, label, cost)} draggable
            onClick={() => onAdd(type)} onDragStart={e => { e.dataTransfer.setData(DRAG_TYPE, type); e.dataTransfer.effectAllowed = 'copy'; }}>
            <kbd aria-hidden="true">{i + 1}</kbd>
            <span>{label}</span>
            <small aria-hidden="true">${cost}</small>
          </button>
        );
      })}
    </div>
  );
}
