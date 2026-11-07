import { useCallback, useEffect, useRef, useState } from 'react';
import { createGame, describeMove, describeMoveShort, keepPlaying, move } from '../game/logic';
import { loadBest, loadGame, saveBest, saveGame } from '../game/storage';
import type { Direction, GameState } from '../game/types';

const MAX_UNDOS = 3;
/** Drop animation flags so a restored state doesn't replay pop/bump animations. */
const settled = (s: GameState): GameState => ({
  ...s,
  ghosts: [],
  tiles: s.tiles.map(({ isNew: _n, merged: _m, ...t }) => t),
});

export function useGame(size: number, announce: (msg: string, spoken?: string) => void) {
  const [game, setGame] = useState<GameState>(() => loadGame(size) ?? createGame(size));
  const [undosLeft, setUndosLeft] = useState(0);
  const [stored, setStored] = useState(() => loadBest(size));
  const current = useRef(game);
  const history = useRef<GameState[]>([]);

  const best = Math.max(stored, game.score);

  useEffect(() => saveGame(game), [game]);
  useEffect(() => {
    if (game.score > stored) {
      setStored(game.score);
      saveBest(size, game.score);
    }
  }, [game.score, stored, size]);

  const commit = useCallback((next: GameState) => {
    current.current = next; // keep the ref fresh so rapid key presses never read stale state
    setGame(next);
  }, []);

  const play = useCallback(
    (dir: Direction) => {
      const before = current.current;
      const result = move(before, dir);
      if (!result.moved) return;
      history.current = [...history.current.slice(-(MAX_UNDOS - 1)), before];
      setUndosLeft(history.current.length);
      commit(result.state);
      announce(describeMove(dir, result), describeMoveShort(dir, result));
    },
    [announce, commit],
  );

  const undo = useCallback(() => {
    const previous = history.current[history.current.length - 1];
    if (!previous) return;
    history.current = history.current.slice(0, -1);
    setUndosLeft(history.current.length);
    commit(settled(previous));
    announce(`Move undone. Score ${previous.score.toLocaleString('en-US')}.`, 'Undone');
  }, [announce, commit]);

  const newGame = useCallback(() => {
    history.current = [];
    setUndosLeft(0);
    commit(createGame(size));
    announce('New game started.', 'New game');
  }, [size, announce, commit]);

  const carryOn = useCallback(() => commit(keepPlaying(current.current)), [commit]);

  return { game, best, play, undo, newGame, carryOn, undosLeft };
}
