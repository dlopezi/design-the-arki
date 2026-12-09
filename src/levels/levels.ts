import type { Design } from '../catalog/types';
import type { GameLevel } from '../realtime/game';
import { lang, type Lang } from '../i18n';
import { chaptersEs, levelTextEs } from './text.es';

export type TutorialStep = {
  text: string;
  textCompact?: string;
  target?: { component: string } | { control: 'play' };
  until: { select: string } | { connect: [string, string] } | { event: 'run' | 'pass' };
};

/** A level file: what the game rules read (`GameLevel`), plus its texts and its designs. */
export type LevelDefinition = GameLevel & {
  id: string; chapter: string; title: string; brief: string;
  referenceDesign: Design;
  startingDesigns: { guided: Design; normal: Design; hard: Design }; guidedHint: string;
  tutorial?: TutorialStep[];
};

const files = import.meta.glob<{ default: LevelDefinition }>('./*.json', { eager: true });
const rawLevels = Object.values(files)
  .map(f => ({ ...f.default, componentOptions: f.default.componentOptions ?? {} }))
  .sort((a, b) => a.id.localeCompare(b.id));

/** The level with its texts in `language`. Rules and designs never change with the language. */
export function translateLevel(level: LevelDefinition, language: Lang): LevelDefinition {
  if (language === 'en') return level;
  const text = levelTextEs[level.id];
  if (!text) return level;
  return {
    ...level,
    chapter: chaptersEs[level.chapter] ?? level.chapter,
    title: text.title,
    brief: text.brief,
    guidedHint: text.guidedHint,
    tutorial: level.tutorial?.map((step, i) => ({ ...step, ...text.tutorial?.[i] })),
  };
}

/** Every level shipped with the game, ordered by id, with texts in the current language. */
export function allLevels(language: Lang = lang()): LevelDefinition[] {
  return rawLevels.map(level => translateLevel(level, language));
}
