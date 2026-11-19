import React, { memo } from 'react';
import Svg, { Path, Rect } from 'react-native-svg';
import { item, Mood, Wear } from './logic';
import { Theme, useTheme } from './theme';

const PIG = [
  '...kk..........kk...',
  '..kwwk........kwwk..',
  '..kwwwkkkkkkkkwwwk..',
  '.kwwwwwwkkkkwwwwwwk.',
  '.kwwwwwwwwwwwwwwwwk.',
  'kwwwwwwwwwwwwwwwwwwk',
  'kwwwwwwwwwwwwwwwwwwk',
  'kwwwwwwwwwwwwwwwwwwk',
  'kwwwwkkkkkkkkkkwwwwk',
  'kwwwwkpkppppkpkwwwwk',
  'kwwwwkpkppppkpkwwwwk',
  'kwwwwkkkkkkkkkkwwwwk',
  'kwwwwwwwwwwwwwwwwwwk',
  '.kwwwwwwwwwwwwwwwwk.',
  '.kwwwwwwwwwwwwwwwwk.',
  '..kkwwwwwwwwwwwwkk..',
  '...kwwkkkkkkkkwwk...',
  '...kkkk......kkkk...',
];
// crispEdges is honoured on web; typed props omit it
const CRISP = { shapeRendering: 'crispEdges' } as object;
const OX = 2, OY = 6;
const EYES: Record<string, number[][]> = {
  dot: [[4, 5], [5, 5], [4, 6], [5, 6], [14, 5], [15, 5], [14, 6], [15, 6]],
  happy: [[3, 6], [4, 5], [5, 5], [6, 6], [13, 6], [14, 5], [15, 5], [16, 6]],
  low: [[4, 6], [5, 6], [14, 6], [15, 6], [3, 4], [4, 4], [15, 4], [16, 4]],
  x: [[3, 4], [5, 4], [4, 5], [3, 6], [5, 6], [14, 4], [16, 4], [15, 5], [14, 6], [16, 6]],
};
const MOUTH: Record<string, number[][]> = {
  grin: [[7, 12], [12, 12], [8, 13], [9, 13], [10, 13], [11, 13]],
  smile: [[8, 12], [11, 12], [9, 13], [10, 13]],
  flat: [[8, 12], [9, 12], [10, 12], [11, 12]],
  frown: [[9, 12], [10, 12], [8, 13], [11, 13]],
  wave: [[7, 13], [8, 12], [9, 13], [10, 12], [11, 13], [12, 12]],
};

const palette = (t: Theme): Record<string, string> => ({
  k: t.ink, w: t.card, p: t.snout, c: t.cheek, r: t.red, R: t.redDk, o: t.wool,
  y: t.coin, Y: t.coinDk, f: t.snout, g: t.leaf, b: t.sky, B: t.skyDk, s: t.sky,
});

/** Groups pixels by colour into one SVG path each, so a sprite is a handful of nodes instead of hundreds. */
function toPaths(pixels: Map<string, string>) {
  const byColor: Record<string, string> = {};
  pixels.forEach((col, pos) => {
    const [x, y] = pos.split(',');
    byColor[col] = (byColor[col] || '') + `M${x} ${y}h1v1h-1z`;
  });
  return byColor;
}

type PipProps = { mood: Mood; wear?: Wear | null; size: number };

export const Pip = memo(function Pip({ mood, wear, size }: PipProps) {
  const t = useTheme();
  const P = palette(t);
  const px = new Map<string, string>();
  const put = (x: number, y: number, col: string) => px.set(`${x},${y}`, col);
  PIG.forEach((row, ry) => [...row].forEach((ch, rx) => { if (ch !== '.') put(rx + OX, ry + OY, P[ch]); }));
  if (mood.cheeks) [[2, 9], [3, 9], [16, 9], [17, 9]].forEach(([a, b]) => put(a + OX, b + OY, P.c));
  EYES[mood.eyes].forEach(([a, b]) => put(a + OX, b + OY, P.k));
  MOUTH[mood.mouth].forEach(([a, b]) => put(a + OX, b + OY, P.k));
  if (mood.tear) [[4, 7], [4, 8], [15, 8]].forEach(([a, b]) => put(a + OX, b + OY, P.s));
  if (mood.sweat) [[21, 8], [20, 9], [21, 9], [20, 10], [21, 10]].forEach(([a, b]) => put(a, b, P.s));
  (['neck', 'face', 'hat'] as const).forEach(slot => {
    const id = wear?.[slot]; const it = id ? item(id) : undefined; if (!it) return;
    it.art.forEach((row, ry) => [...row].forEach((ch, rx) => { if (ch !== '.') put(it.x + rx, it.y + ry, P[ch]); }));
  });
  const paths = toPaths(px);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...CRISP}>
      {Object.entries(paths).map(([col, d]) => <Path key={col} d={d} fill={col} />)}
    </Svg>
  );
});

function Art({ art, size, colorFor }: { art: string[]; size: number; colorFor: (ch: string) => string }) {
  const px = new Map<string, string>();
  art.forEach((r, ry) => [...r].forEach((ch, rx) => { if (ch !== '.') px.set(`${rx},${ry}`, colorFor(ch)); }));
  const paths = toPaths(px);
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${art[0].length} ${art.length}`} {...CRISP}>
      {Object.entries(paths).map(([col, d]) => <Path key={col} d={d} fill={col} />)}
    </Svg>
  );
}

const COIN = ['...YYYY...', '..YyyyyY..', '.YyyYYyyY.', 'YyyYyyyyyY', 'YyyYyyyyyY', 'YyyYyyyyyY', 'YyyYyyyyyY', '.YyyYYyyY.', '..YyyyyY..', '...YYYY...'];
export function Coin({ size = 18 }: { size?: number }) {
  const P = palette(useTheme());
  return <Art art={COIN} size={size} colorFor={ch => P[ch]} />;
}

const BADGE = ['....kk....', '...kyyk...', '..kyyyyk..', '.kyyYYyyk.', 'kyyYyyYyyk', 'kyyYyyYyyk', '.kyyYYyyk.', '..kyyyyk..', '...kyyk...', '....kk....'];
export function Badge({ done, size = 30 }: { done: boolean; size?: number }) {
  const P = palette(useTheme());
  return <Art art={BADGE} size={size} colorFor={ch => (done || ch === 'k' ? P[ch] : P.w)} />;
}

/* ---------- icons (same pixel paths as the original) ---------- */
export const TAB_ICONS: Record<string, string> = {
  today: 'M3 1h4v1h1v1h1v4h-1v1h-1v1h-4v-1h-1v-1h-1v-4h1v-1h1zM4 4v1h1v-1zM6 4v1h1v-1z',
  week: 'M1 2h8v7h-8zM2 4v4h6v-4zM2 0h1v2h-1zM7 0h1v2h-1zM3 5h1v1h-1zM5 5h1v1h-1z',
  jars: 'M3 0h4v2h-4zM2 2h6v1h1v6h-8v-6h1zM3 5v3h4v-3z',
  missions: 'M4 0h2v1h1v1h1v1h1v2h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1v-1h-1v-2h1v-1h1v-1h1zM4 3v2h2v-2z',
  shop: 'M1 2h8v2h-1v5h-6v-5h-1zM3 0h4v2h-1v-1h-2v1h-1zM4 5v2h2v-2z',
};

export function TabIcon({ id, color }: { id: string; color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 10 10" {...CRISP}>
      <Path d={TAB_ICONS[id]} fill={color} fillRule="evenodd" />
    </Svg>
  );
}

export function Gear({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 9 9" {...CRISP}>
      <Path fill={color} fillRule="evenodd" d="M4 0h1v1h1v1h1v-1h1v1h-1v1h1v1h1v1h-1v1h1v1h-1v1h-1v-1h-1v1h-1v1h-1v-1h-1v-1h-1v1h-1v-1h1v-1h-1v-1h-1v-1h1v-1h-1v-1h1v1h1v-1h1zM3 3v3h3v-3z" />
    </Svg>
  );
}

export function Flame({ lit }: { lit: boolean }) {
  const t = useTheme();
  return (
    <Svg width={16} height={16} viewBox="0 0 9 9" {...CRISP}>
      <Path fill={lit ? t.coin : 'none'} stroke={t.ink} strokeWidth={1} d="M4 .5h1v2h3v1h-1v1h-1v1h1v3h-1v-1h-3v1h-1v-3h1v-1h-1v-1h-1v-1h3z" />
    </Svg>
  );
}

/** Segmented progress bar, e.g. [■■■■■□□□]. */
export function Segs({ ratio, segs = 20, height = 16 }: { ratio: number; segs?: number; height?: number }) {
  const t = useTheme();
  const on = Math.min(segs, Math.round(Math.min(ratio, 1) * segs));
  const col = ratio > 1 ? t.bad : t.ink;
  const gap = 0.15;
  return (
    <Svg width="100%" height={height} viewBox={`0 0 ${segs} 1`} preserveAspectRatio="none" style={{ flex: 1 }}>
      {Array.from({ length: on }, (_, i) => <Rect key={i} x={i + gap / 2} y={0} width={1 - gap} height={1} fill={col} />)}
    </Svg>
  );
}
