import type { GameState, Tile } from './types';

/** Build a state from a grid of numbers (0 = empty). Test helper only. */
export function stateFromGrid(rows: number[][], extra: Partial<GameState> = {}): GameState {
  const tiles: Tile[] = [];
  let id = 1;
  rows.forEach((row, r) =>
    row.forEach((value, c) => {
      if (value) tiles.push({ id: id++, value, row: r, col: c });
    }),
  );
  return {
    size: rows.length,
    tiles,
    ghosts: [],
    score: 0,
    moves: 0,
    won: false,
    keepPlaying: false,
    over: false,
    nextId: id,
    ...extra,
  };
}

/** Read a state back as a grid of numbers. Test helper only. */
export function toGrid(state: GameState): number[][] {
  const g = Array.from({ length: state.size }, () => Array<number>(state.size).fill(0));
  for (const t of state.tiles) g[t.row][t.col] = t.value;
  return g;
}
