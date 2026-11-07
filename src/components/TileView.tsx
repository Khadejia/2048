import type { CSSProperties } from 'react';
import { ANIMALS, CITIES, FOODS, type TileSet } from '../game/settings';
import type { Tile } from '../game/types';
import { Flag } from './Flag';
import { Glyph } from './Glyph';

interface Props {
  tile: Tile;
  ghost?: boolean;
  tileSet: TileSet;
  patterns: boolean;
}

export function TileView({ tile, ghost, tileSet, patterns }: Props) {
  const level = Math.min(11, Math.log2(tile.value));
  const city = tileSet === 'travel' ? CITIES[tile.value] : undefined;
  const emoji = tileSet === 'foods' ? FOODS[tile.value]?.emoji : tileSet === 'animals' ? ANIMALS[tile.value]?.emoji : undefined;
  const cls = ['tile', `lv-${level}`, ghost && 'ghost', tile.merged && 'merged', tile.isNew && 'new'].filter(Boolean).join(' ');
  const style = { '--r': tile.row, '--c': tile.col } as CSSProperties;
  return (
    <div className={cls} style={style} data-digits={String(tile.value).length} data-named={city ? 'true' : undefined} aria-hidden="true">
      {patterns && <Glyph level={level} />}
      {city && <Flag code={city.flag} />}
      {emoji && <span className="emoji" aria-hidden="true">{emoji}</span>}
      <span className="num">{tile.value}</span>
      {city && <span className="name">{city.name}</span>}
    </div>
  );
}
