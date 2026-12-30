export type ResultHotkeyAction = 'worldmap' | 'playAgain' | 'nextMission' | 'dismissModal' | null;

export interface ResultHotkeyContext {
  key: string;
  code?: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  isTextInput?: boolean;
  isModalOpen?: boolean;
  canNextMission?: boolean;
}

/**
 * Maps keyboard events on the scoring/result screen to quick navigation actions:
 * - M -> World Map
 * - P -> Play Again
 * - N -> Next Mission (when available / on victory)
 */
export function resolveResultHotkey(ctx: ResultHotkeyContext): ResultHotkeyAction {
  if (ctx.ctrlKey || ctx.metaKey || ctx.altKey || ctx.isTextInput) {
    return null;
  }

  const normalizedKey = ctx.key.toLowerCase();

  if (ctx.isModalOpen) {
    if (normalizedKey === 'enter' || normalizedKey === ' ' || normalizedKey === 'escape') {
      return 'dismissModal';
    }
    return null;
  }

  if (ctx.code === 'KeyM' || normalizedKey === 'm') {
    return 'worldmap';
  }
  if (ctx.code === 'KeyP' || normalizedKey === 'p') {
    return 'playAgain';
  }
  if ((ctx.code === 'KeyN' || normalizedKey === 'n') && ctx.canNextMission) {
    return 'nextMission';
  }

  return null;
}
