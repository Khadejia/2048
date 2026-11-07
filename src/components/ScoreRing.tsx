import { LEVELS } from '../game/logic';

const R = 68;
const CIRC = 2 * Math.PI * R;
const SEG = CIRC / LEVELS;

/** 11 arcs, one per tile level. Each lights up in its tile's colour when reached. */
export function ScoreRing({ lit, best }: { lit: number; best: number }) {
  return (
    <div className="ring" role="img" aria-label={`Progress: ${lit} of ${LEVELS} tile levels reached. Best tile ${best}.`}>
      <svg aria-hidden="true" viewBox="0 0 160 160">
        {Array.from({ length: LEVELS }, (_, i) => (
          <circle
            key={i}
            cx="80" cy="80" r={R} fill="none" strokeWidth="12"
            stroke={i < lit ? `var(--lv-${i + 1})` : 'rgba(255,255,255,.15)'}
            strokeDasharray={`${SEG - 8} ${CIRC - SEG + 8}`}
            strokeDashoffset={-i * SEG}
          />
        ))}
      </svg>
      <div className="ring-label"><strong>{best || '–'}</strong><span>best tile</span></div>
    </div>
  );
}
