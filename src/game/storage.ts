import type { GameState } from './types';

/**
 * Storage wrapper that never throws (private mode, quota, corrupted JSON).
 *
 * It uses sessionStorage on purpose: the game survives a refresh or switching tabs, but closing the tab
 * (leaving the site) wipes everything, so the next visit starts like a first visit: new game, default
 * settings, onboarding. To keep data across visits instead, return window.localStorage below.
 */
const PREFIX = 'tile2048';
const area = (): Storage => window.sessionStorage;

/** Earlier builds saved to localStorage. Remove those leftovers so they can't resurrect an old game. */
(function purgeLegacy() {
  try {
    for (const key of Object.keys(window.localStorage)) if (key.startsWith(`${PREFIX}:`)) window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
})();

function read<T>(key: string): T | null {
  try {
    const raw = area().getItem(`${PREFIX}:${key}`);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    area().setItem(`${PREFIX}:${key}`, JSON.stringify(value));
  } catch {
    /* storage unavailable: the game still works, it just won't persist */
  }
}

function isValidGame(g: GameState | null, size: number): g is GameState {
  if (!g || g.size !== size || !Array.isArray(g.tiles)) return false;
  const seen = new Set<string>();
  for (const t of g.tiles) {
    const inBounds = Number.isInteger(t.row) && Number.isInteger(t.col) && t.row >= 0 && t.col >= 0 && t.row < size && t.col < size;
    const power = Number.isInteger(t.value) && t.value >= 2 && (t.value & (t.value - 1)) === 0;
    const key = `${t.row},${t.col}`;
    if (!inBounds || !power || seen.has(key)) return false;
    seen.add(key);
  }
  return typeof g.score === 'number' && typeof g.nextId === 'number';
}

/** Only ONE game is ever saved. Changing the grid size starts a fresh game (see App). */
export const loadGame = (size: number): GameState | null => {
  const g = read<GameState>('game');
  return isValidGame(g, size) ? { ...g, ghosts: [] } : null;
};
export const saveGame = (g: GameState): void => write('game', { ...g, ghosts: [] });
export const clearGame = (): void => {
  try {
    area().removeItem(`${PREFIX}:game`);
  } catch {
    /* ignore */
  }
};
export const loadBest = (size: number): number => read<number>(`best:${size}`) ?? 0;
export const saveBest = (size: number, v: number): void => write(`best:${size}`, v);
export const loadRaw = <T,>(key: string): T | null => read<T>(key);
export const saveRaw = (key: string, v: unknown): void => write(key, v);
