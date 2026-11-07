import { useRef, type CSSProperties, type ReactNode } from 'react';
import type { TileSet } from '../game/settings';
import type { Direction, GameState } from '../game/types';
import { useSwipe } from '../hooks/useInput';
import { TileView } from './TileView';

interface Props {
  state: GameState;
  tileSet: TileSet;
  patterns: boolean;
  onMove: (d: Direction) => void;
  overlay?: ReactNode;
}

export function Board({ state, tileSet, patterns, onMove, overlay }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useSwipe(ref, onMove);
  const summary = `Game board, ${state.size} by ${state.size}. ${state.tiles.length} tiles. Highest tile ${Math.max(0, ...state.tiles.map((t) => t.value))}.`;
  return (
    <div ref={ref} className="board" data-size={state.size} style={{ '--n': state.size } as CSSProperties} role="group" aria-label={summary} tabIndex={0}>
      <div className="cells" aria-hidden="true">
        {Array.from({ length: state.size * state.size }, (_, i) => <div key={i} className="cell" />)}
      </div>
      <div className="tiles">
        {state.tiles.map((t) => <TileView key={t.id} tile={t} tileSet={tileSet} patterns={patterns} />)}
        {state.ghosts.map((t) => <TileView key={t.id} tile={t} ghost tileSet={tileSet} patterns={patterns} />)}
      </div>
      {overlay}
    </div>
  );
}
