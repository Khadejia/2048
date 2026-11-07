import { describe, expect, it } from 'vitest';
import { canMove, createGame, describeMove, describeMoveShort, keepPlaying, levelsReached, move } from './logic';
import { stateFromGrid, toGrid } from './testUtils';

/** Deterministic RNG so spawns are predictable: always picks the first empty cell and a "2". */
const first = () => 0;
/** Strip the spawned tile so tests can assert on the slide/merge result alone. */
const slideOnly = (rows: number[][], dir: Parameters<typeof move>[1]) => {
  const r = move(stateFromGrid(rows), dir, first);
  return { ...r, grid: toGrid({ ...r.state, tiles: r.state.tiles.filter((t) => !t.isNew) }) };
};

describe('slide and merge', () => {
  it('slides tiles to the edge', () => {
    expect(slideOnly([[0, 0, 0, 2], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 'left').grid[0]).toEqual([2, 0, 0, 0]);
  });
  it('merges equal neighbours', () => {
    const r = slideOnly([[2, 2, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 'left');
    expect(r.grid[0]).toEqual([4, 0, 0, 0]);
    expect(r.gained).toBe(4);
  });
  it('merges four equal tiles into two pairs, not one', () => {
    expect(slideOnly([[2, 2, 2, 2], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 'left').grid[0]).toEqual([4, 4, 0, 0]);
  });
  it('merges from the leading edge: 2 2 2 -> 4 2', () => {
    expect(slideOnly([[2, 2, 2, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 'left').grid[0]).toEqual([4, 2, 0, 0]);
    expect(slideOnly([[0, 2, 2, 2], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 'right').grid[0]).toEqual([0, 0, 2, 4]);
  });
  it('never merges a freshly merged tile again', () => {
    expect(slideOnly([[4, 2, 2, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 'left').grid[0]).toEqual([4, 4, 0, 0]);
  });
  it('works in every direction', () => {
    const base = [[2, 0, 0, 0], [2, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
    expect(slideOnly(base, 'up').grid.map((r) => r[0])).toEqual([4, 0, 0, 0]);
    expect(slideOnly(base, 'down').grid.map((r) => r[0])).toEqual([0, 0, 0, 4]);
  });
  it('supports other grid sizes', () => {
    const r = slideOnly([[2, 2, 0], [0, 0, 0], [0, 0, 0]], 'right');
    expect(r.grid[0]).toEqual([0, 0, 4]);
  });
});

describe('move bookkeeping', () => {
  it('returns the same state when nothing moves', () => {
    const s = stateFromGrid([[2, 4, 8, 16], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]);
    const r = move(s, 'left', first);
    expect(r.moved).toBe(false);
    expect(r.state).toBe(s);
  });
  it('spawns exactly one tile after a valid move', () => {
    const s = stateFromGrid([[0, 0, 0, 2], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]);
    const r = move(s, 'left', first);
    expect(r.state.tiles).toHaveLength(2);
    expect(r.spawned?.isNew).toBe(true);
  });
  it('keeps tile ids stable for tiles that only slide', () => {
    const s = stateFromGrid([[0, 0, 0, 2], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]);
    const r = move(s, 'left', first);
    expect(r.state.tiles.find((t) => t.id === s.tiles[0].id)).toMatchObject({ row: 0, col: 0 });
  });
  it('creates a new id for merged tiles and keeps the sources as ghosts', () => {
    const s = stateFromGrid([[2, 2, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]);
    const r = move(s, 'left', first);
    const merged = r.state.tiles.find((t) => t.merged);
    expect(merged?.value).toBe(4);
    expect(s.tiles.map((t) => t.id)).not.toContain(merged?.id);
    expect(r.state.ghosts.map((g) => g.id).sort()).toEqual(s.tiles.map((t) => t.id).sort());
    expect(r.state.ghosts.every((g) => g.row === 0 && g.col === 0)).toBe(true);
  });
  it('does not mutate the previous state (undo-safe)', () => {
    const s = stateFromGrid([[2, 2, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]);
    const snapshot = JSON.stringify(s);
    move(s, 'left', first);
    expect(JSON.stringify(s)).toBe(snapshot);
  });
  it('adds merged values to the score', () => {
    const s = stateFromGrid([[2, 2, 4, 4], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], { score: 10 });
    expect(move(s, 'left', first).state.score).toBe(10 + 4 + 8);
  });
});

describe('win and game over', () => {
  it('detects reaching 2048 and then blocks moves until the player keeps going', () => {
    const s = stateFromGrid([[1024, 1024, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]);
    const r = move(s, 'left', first);
    expect(r.state.won).toBe(true);
    expect(move(r.state, 'down', first).moved).toBe(false);
    expect(move(keepPlaying(r.state), 'down', first).moved).toBe(true);
  });
  it('detects game over on a full board with no merges', () => {
    const almost = [[2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [0, 4, 8, 16]];
    expect(canMove(stateFromGrid(almost))).toBe(true);
    const r = move(stateFromGrid(almost), 'left', first); // slides left, then a 2 fills the last gap
    expect(r.state.tiles).toHaveLength(16);
    expect(canMove(r.state)).toBe(false);
    expect(r.state.over).toBe(true);
  });
  it('is not game over while a merge is still possible', () => {
    expect(canMove(stateFromGrid([[2, 2, 4, 8], [4, 8, 16, 32], [8, 16, 32, 64], [16, 32, 64, 128]]))).toBe(true);
  });
});

describe('helpers', () => {
  it('creates a game with two starting tiles', () => {
    expect(createGame(4, first).tiles).toHaveLength(2);
    expect(createGame(6, first).size).toBe(6);
  });
  it('reports tile levels reached', () => {
    expect(levelsReached(stateFromGrid([[2, 256, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]))).toBe(8);
  });
  it('describes moves for screen readers', () => {
    const s = stateFromGrid([[8, 8, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], { score: 1224 });
    const text = describeMove('left', move(s, 'left', first));
    expect(text).toContain('Moved left.');
    expect(text).toContain('Merged 8 and 8 into 16.');
    expect(text).toContain('Score 1,240.');
  });
  it('speaks only a word or number', () => {
    const merge = stateFromGrid([[8, 8, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]);
    expect(describeMoveShort('left', move(merge, 'left', first))).toBe('16');
    const slide = stateFromGrid([[0, 0, 0, 2], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]);
    expect(describeMoveShort('left', move(slide, 'left', first))).toBe('Left');
    const win = stateFromGrid([[1024, 1024, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]);
    expect(describeMoveShort('left', move(win, 'left', first))).toBe('You win');
  });
});
