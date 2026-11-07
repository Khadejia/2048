import type { Direction, GameState, MoveResult, Rng, Tile } from './types';

/** Pure game logic. No React, no DOM, no globals except the injectable RNG. */

const WIN_VALUE = 2048;
export const LEVELS = 11; // 2, 4, 8 ... 2048

export function createGame(size = 4, rng: Rng = Math.random): GameState {
  let state: GameState = {
    size,
    tiles: [],
    ghosts: [],
    score: 0,
    moves: 0,
    won: false,
    keepPlaying: false,
    over: false,
    nextId: 1,
  };
  state = spawn(state, rng).state;
  state = spawn(state, rng).state;
  return { ...state, tiles: state.tiles.map(({ isNew: _n, ...t }) => t) };
}

/** Lines of cells ordered from the edge tiles slide towards. */
function lines(size: number, dir: Direction): Array<Array<[number, number]>> {
  const out: Array<Array<[number, number]>> = [];
  for (let i = 0; i < size; i++) {
    const line: Array<[number, number]> = [];
    for (let j = 0; j < size; j++) {
      if (dir === 'left') line.push([i, j]);
      else if (dir === 'right') line.push([i, size - 1 - j]);
      else if (dir === 'up') line.push([j, i]);
      else line.push([size - 1 - j, i]);
    }
    out.push(line);
  }
  return out;
}

export function move(state: GameState, dir: Direction, rng: Rng = Math.random): MoveResult {
  const blocked = state.over || (state.won && !state.keepPlaying);
  if (blocked) return { state, moved: false, gained: 0, merges: [] };

  const grid = new Map<string, Tile>();
  for (const t of state.tiles) grid.set(`${t.row},${t.col}`, t);

  let nextId = state.nextId;
  let gained = 0;
  let moved = false;
  const tiles: Tile[] = [];
  const ghosts: Tile[] = [];
  const merges: number[] = [];

  for (const line of lines(state.size, dir)) {
    // 1. Collect tiles in slide order and merge equal neighbours (each tile merges once).
    const groups: Array<{ value: number; sources: Tile[] }> = [];
    for (const [r, c] of line) {
      const t = grid.get(`${r},${c}`);
      if (!t) continue;
      const last = groups[groups.length - 1];
      if (last && last.sources.length === 1 && last.value === t.value) {
        last.sources.push(t);
        last.value *= 2;
      } else {
        groups.push({ value: t.value, sources: [t] });
      }
    }
    // 2. Lay the groups out from the edge.
    groups.forEach((g, k) => {
      const [r, c] = line[k];
      if (g.sources.length === 1) {
        const s = g.sources[0];
        if (s.row !== r || s.col !== c) moved = true;
        tiles.push({ id: s.id, value: s.value, row: r, col: c });
      } else {
        moved = true;
        gained += g.value;
        merges.push(g.value);
        tiles.push({ id: nextId++, value: g.value, row: r, col: c, merged: true });
        for (const s of g.sources) ghosts.push({ id: s.id, value: s.value, row: r, col: c });
      }
    });
  }

  if (!moved) return { state, moved: false, gained: 0, merges: [] };

  const afterSlide: GameState = {
    ...state,
    tiles,
    ghosts,
    score: state.score + gained,
    moves: state.moves + 1,
    nextId,
  };
  const { state: spawnedState, tile: spawned } = spawn(afterSlide, rng);
  const won = state.won || spawnedState.tiles.some((t) => t.value >= WIN_VALUE);
  const final: GameState = { ...spawnedState, won };
  final.over = !canMove(final);
  return { state: final, moved: true, gained, merges, spawned };
}

function emptyCells(state: GameState): Array<[number, number]> {
  const taken = new Set(state.tiles.map((t) => `${t.row},${t.col}`));
  const out: Array<[number, number]> = [];
  for (let r = 0; r < state.size; r++)
    for (let c = 0; c < state.size; c++) if (!taken.has(`${r},${c}`)) out.push([r, c]);
  return out;
}

function spawn(state: GameState, rng: Rng = Math.random): { state: GameState; tile?: Tile } {
  const empty = emptyCells(state);
  if (empty.length === 0) return { state };
  const [row, col] = empty[Math.floor(rng() * empty.length)];
  const tile: Tile = { id: state.nextId, value: rng() < 0.9 ? 2 : 4, row, col, isNew: true };
  return { state: { ...state, tiles: [...state.tiles, tile], nextId: state.nextId + 1 }, tile };
}

export function canMove(state: GameState): boolean {
  if (emptyCells(state).length > 0) return true;
  const at = new Map(state.tiles.map((t) => [`${t.row},${t.col}`, t.value]));
  for (const t of state.tiles) {
    if (at.get(`${t.row},${t.col + 1}`) === t.value) return true;
    if (at.get(`${t.row + 1},${t.col}`) === t.value) return true;
  }
  return false;
}

export function highestTile(state: GameState): number {
  return state.tiles.reduce((m, t) => Math.max(m, t.value), 0);
}

/** How many of the 11 tile levels have been reached (drives the progress ring). */
export function levelsReached(state: GameState): number {
  const top = highestTile(state);
  return top === 0 ? 0 : Math.min(LEVELS, Math.log2(top));
}

export function keepPlaying(state: GameState): GameState {
  return { ...state, keepPlaying: true };
}

/** Screen-reader sentence for a move. */
export function describeMove(dir: Direction, r: MoveResult): string {
  if (!r.moved) return `Can't move ${dir}.`;
  const parts = [`Moved ${dir}.`];
  if (r.merges.length === 0) parts.push('No merges.');
  for (const v of r.merges) parts.push(`Merged ${v / 2} and ${v / 2} into ${v}.`);
  if (r.spawned)
    parts.push(`New tile ${r.spawned.value} at row ${r.spawned.row + 1}, column ${r.spawned.col + 1}.`);
  parts.push(`Score ${r.state.score.toLocaleString('en-US')}.`);
  if (r.state.over) parts.push('Game over. No moves left.');
  else if (r.state.won && r.merges.includes(WIN_VALUE)) parts.push('You reached 2048!');
  return parts.join(' ');
}

/**
 * Minimal spoken cue, kept to one or two words so fast play isn't overwhelming:
 * the biggest tile just made ("16"), otherwise the direction ("Left").
 * The screen-reader live region uses describeMove() for the full sentence.
 */
export function describeMoveShort(dir: Direction, r: MoveResult): string {
  if (!r.moved) return '';
  if (r.state.over) return 'Game over';
  if (r.state.won && r.merges.includes(WIN_VALUE)) return 'You win';
  if (r.merges.length) return String(Math.max(...r.merges));
  return dir[0].toUpperCase() + dir.slice(1);
}
