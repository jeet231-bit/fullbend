import type { Practitioner } from '../content.ts';

/** Portraits made of tape: each person is a handful of round-ended strips in a movement they teach. */
const poses: Record<Practitioner['pose'], { head: [number, number]; strips: [string, 0 | 1][] }> = {
  run: { head: [122, 42], strips: [['M112 76 L98 130', 0], ['M112 78 L84 98 L64 82', 1], ['M112 78 L136 102 L158 88', 1], ['M98 130 L134 150 L122 192', 0], ['M98 130 L76 168 L38 164', 1]] },
  reach: { head: [100, 62], strips: [['M100 94 L100 146', 0], ['M100 96 L70 66 L78 22', 1], ['M100 96 L130 66 L122 22', 1], ['M100 146 L82 204', 0], ['M100 146 L118 204', 0]] },
  squat: { head: [104, 56], strips: [['M98 88 L74 138', 0], ['M98 92 L128 100 L160 92', 1], ['M74 138 L122 146 L106 200', 0], ['M106 200 L128 200', 1]] },
  fold: { head: [140, 122], strips: [['M88 78 L128 98', 0], ['M124 98 L118 140 L132 176', 1], ['M88 78 L84 140 L78 200', 0], ['M78 200 L104 200', 1]] },
  plank: { head: [160, 98], strips: [['M136 112 L82 138', 0], ['M136 112 L138 158 L164 158', 1], ['M82 138 L28 158', 0], ['M82 138 L46 106', 1]] },
};

const palettes: Record<Practitioner['background'], { bg: string; main: string; second: string }> = {
  blue: { bg: '#8CCBEA', main: '#0E3A46', second: '#FFFFFF' },
  pink: { bg: '#FF7A9C', main: '#0E3A46', second: '#FFFFFF' },
  white: { bg: '#FFFFFF', main: '#FF7A9C', second: '#0E3A46' },
  saffron: { bg: '#F5B83D', main: '#0E3A46', second: '#FFFFFF' },
  petrol: { bg: '#0E3A46', main: '#8CCBEA', second: '#FF7A9C' },
};

export function Figure({ person, className = '' }: { person: Practitioner; className?: string }) {
  const { head, strips } = poses[person.pose];
  const { bg, main, second } = palettes[person.background];
  return (
    <svg viewBox="0 0 200 224" className={className} style={{ background: bg }} role="img" aria-label={`Illustration of ${person.first} made from strips of tape`}>
      {strips.map(([d, tone]) => (
        <path key={d} d={d} fill="none" stroke={tone ? second : main} strokeWidth={19} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      <circle cx={head[0]} cy={head[1]} r={15} fill={main} />
    </svg>
  );
}