/** One distinct shape per tile level, so tiles never rely on colour alone. */
const SHAPES = [
  <circle cx="7" cy="7" r="5" />,
  <rect x="2" y="2" width="10" height="10" />,
  <path d="M7 2L13 12H1z" />,
  <path d="M7 1L13 7L7 13L1 7z" />,
  <path d="M5 1h4v4h4v4H9v4H5V9H1V5h4z" />,
  <path d="M4 2h6l4 5-4 5H4L0 7z" />,
  <path d="M7 1l2 4 4 .5-3 3 .8 4.5L7 11l-3.8 2 .8-4.5-3-3L5 5z" />,
  <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="2" />,
  <path d="M1 7a6 6 0 0112 0z" />,
  <path d="M1 2h12v2H1zM1 6h12v2H1zM1 10h12v2H1z" />,
  <path d="M1 3l6 8 6-8z" />,
];

export function Glyph({ level }: { level: number }) {
  return (
    <svg className="glyph" aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
      {SHAPES[(level - 1) % SHAPES.length]}
    </svg>
  );
}
