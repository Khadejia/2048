import type { ReactNode } from 'react';
import type { FlagCode } from '../game/settings';

/** Small hand-drawn flags (30×20). No images, so they render the same on every OS. */
const UnionJack = (
  <>
    <rect width="30" height="20" fill="#012169" />
    <path d="M0 0L30 20M30 0L0 20" stroke="#fff" strokeWidth="4" />
    <path d="M0 0L30 20M30 0L0 20" stroke="#C8102E" strokeWidth="1.6" />
    <path d="M15 0V20M0 10H30" stroke="#fff" strokeWidth="6" />
    <path d="M15 0V20M0 10H30" stroke="#C8102E" strokeWidth="3.6" />
  </>
);
const tricolor = (a: string, b: string, c: string) => (
  <>
    <rect width="10" height="20" fill={a} />
    <rect x="10" width="10" height="20" fill={b} />
    <rect x="20" width="10" height="20" fill={c} />
  </>
);

const FLAGS: Record<FlagCode, ReactNode> = {
  CA: (<><rect width="30" height="20" fill="#fff" /><rect width="7.5" height="20" fill="#D52B1E" /><rect x="22.5" width="7.5" height="20" fill="#D52B1E" /><path d="M15 3L16.5 7L19.5 6L18 10L20.5 11.5L16 12.5L16 16L14 16L14 12.5L9.5 11.5L12 10L10.5 6L13.5 7Z" fill="#D52B1E" /></>),
  UK: UnionJack,
  MX: (<>{tricolor('#006847', '#fff', '#CE1126')}<circle cx="15" cy="10" r="2.6" fill="#8C6A3F" /></>),
  FR: tricolor('#0055A4', '#fff', '#EF4135'),
  JP: (<><rect width="30" height="20" fill="#fff" /><circle cx="15" cy="10" r="5" fill="#BC002D" /></>),
  US: (
    <>
      <rect width="30" height="20" fill="#fff" />
      {[0, 2, 4, 6].map((i) => <rect key={i} y={(i * 20) / 7} width="30" height={20 / 7} fill="#B22234" />)}
      <rect width="13" height="11.4" fill="#3C3B6E" />
      {[0, 1, 2].flatMap((x) => [0, 1, 2].map((y) => <circle key={`${x}${y}`} cx={2.5 + x * 4} cy={2.6 + y * 3.4} r=".8" fill="#fff" />))}
    </>
  ),
  AU: (
    <>
      <rect width="30" height="20" fill="#012169" />
      <g transform="scale(.5)">{UnionJack}</g>
      <circle cx="7.5" cy="15" r="1.7" fill="#fff" /><circle cx="22" cy="4.5" r="1.1" fill="#fff" /><circle cx="25.5" cy="9" r="1.1" fill="#fff" />
      <circle cx="19.5" cy="10.5" r="1.1" fill="#fff" /><circle cx="22.5" cy="15.5" r="1.1" fill="#fff" />
    </>
  ),
  KR: (
    <>
      <rect width="30" height="20" fill="#fff" />
      <path d="M11 10a4 4 0 018 0z" fill="#CD2E3A" /><path d="M11 10a4 4 0 008 0z" fill="#0047A0" />
      <path d="M3 3.5l3-2M2.3 5.5l3-2M24 1.5l3 2M24.7 3.5l3 2M3 16.5l3 2M2.3 14.5l3 2M24 18.5l3-2M24.7 16.5l3-2" stroke="#000" strokeWidth="1" />
    </>
  ),
  IT: tricolor('#009246', '#fff', '#CE2B37'),
  BR: (<><rect width="30" height="20" fill="#009C3B" /><path d="M15 2L27 10L15 18L3 10z" fill="#FFDF00" /><circle cx="15" cy="10" r="4" fill="#002776" /></>),
};

export function Flag({ code }: { code: FlagCode }) {
  return (
    <span className="flag">
      <svg aria-hidden="true" viewBox="0 0 30 20" preserveAspectRatio="none">{FLAGS[code]}</svg>
    </span>
  );
}
