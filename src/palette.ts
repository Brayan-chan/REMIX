export type GradientPalette = { top: string; middle: string; bottom: string; glow: string };

const palettes: GradientPalette[] = [
  { top: '#5A4A42', middle: '#252321', bottom: '#090A0A', glow: '#B58C6C' },
  { top: '#39413E', middle: '#1A2220', bottom: '#080A09', glow: '#78958B' },
  { top: '#49424C', middle: '#211E23', bottom: '#09090A', glow: '#967F9C' },
  { top: '#3E4654', middle: '#1B2028', bottom: '#08090B', glow: '#7789A5' },
  { top: '#524239', middle: '#271D18', bottom: '#0A0908', glow: '#B4784F' },
  { top: '#444441', middle: '#20201E', bottom: '#090909', glow: '#8E8D81' },
];

export function paletteFor(seed = 'Nox Music'): GradientPalette {
  const value = [...seed].reduce((total, char, index) => total + char.charCodeAt(0) * (index + 1), 0);
  return palettes[value % palettes.length];
}
