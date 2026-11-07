export type Direction = 'up' | 'down' | 'left' | 'right';
export type Rng = () => number;

export interface Tile {
  /** Stable identity: lets the UI slide a tile instead of re-creating it. */
  id: number;
  value: number;
  row: number;
  col: number;
  /** True for the tile created by a merge (plays the "bump" animation). */
  merged?: boolean;
  /** True for the tile spawned after a move (plays the "pop" animation). */
  isNew?: boolean;
}

export interface GameState {
  size: number;
  tiles: Tile[];
  /** Tiles consumed by merges in the last move. Rendered briefly while they slide into place. */
  ghosts: Tile[];
  score: number;
  moves: number;
  won: boolean;
  keepPlaying: boolean;
  over: boolean;
  nextId: number;
}

export interface MoveResult {
  state: GameState;
  moved: boolean;
  gained: number;
  /** Values created by merges, e.g. [16] for 8 + 8. */
  merges: number[];
  spawned?: Tile;
}
