/**
 * OBSIDIAN // Typed token mirror.
 *
 * `tokens.css` is the runtime source of truth; this module is the typed mirror
 * used by TS logic (canvas drawing, charts, inline styles, Tailwind preset).
 * Values intentionally match the CSS file 1:1 鈥?a change to one is a change to
 * both, and `docs/02-tokens.md` documents the contract.
 */

export const palette = {
  black: '#000000',
  ink950: '#0a0b0c',
  ink900: '#101112',
  ink880: '#121314',
  ink850: '#16181a',
  ink800: '#1d1f20',
  ink750: '#242424',
  ink700: '#272727',
  ink650: '#2e3032',
  ink600: '#333333',
  ink500: '#585858',
  white: '#ffffff',
  paper: '#f2f3f2',
  paperWarm: '#e8e6e3',
  grey300: '#d2d2d2',
  grey400: '#ababab',
  grey500: '#8d8d8d',
  grey600: '#8b8d8c',
  grey700: '#565656',
  cyan300: '#7be7ff',
  cyan400: '#3ad9ff',
  cyan500: '#18d1ff',
  cyan600: '#06bbff',
  cyan900: '#063646',
  amber300: '#ffd08a',
  amber400: '#eeb763',
  amber500: '#e0a04a',
  lime500: '#8fc31f',
  lime300: '#c8eb21',
  blue500: '#3387fb',
  red500: '#ff5252',
  red600: '#e5484d',
  red800: '#c7151e',
} as const;

/** Semantic alias 鈥?prefer these over `palette` in product code. */
export const color = {
  bgCanvas: 'var(--bg-canvas)',
  bgSunken: 'var(--bg-sunken)',
  bgSurface: 'var(--bg-surface)',
  bgSurfaceRaised: 'var(--bg-surface-raised)',
  borderSubtle: 'var(--border-subtle)',
  borderDefault: 'var(--border-default)',
  borderStrong: 'var(--border-strong)',
  borderActive: 'var(--border-active)',
  textPrimary: 'var(--text-primary)',
  textSecondary: 'var(--text-secondary)',
  textMuted: 'var(--text-muted)',
  accentPrimary: 'var(--accent-primary)',
  accentWarm: 'var(--accent-warm)',
  statusDanger: 'var(--status-danger)',
  statusSuccess: 'var(--status-success)',
  statusWarning: 'var(--status-warning)',
  statusInfo: 'var(--status-info)',
  statusLocked: 'var(--status-locked)',
} as const;

/** Accent literals for canvas/WebGL contexts, where CSS vars are unusable. */
export const canvasColor = {
  accent: palette.cyan500,
  warm: palette.amber400,
  danger: palette.red500,
  success: palette.lime500,
  info: palette.blue500,
  ink: palette.ink800,
  paper: palette.paper,
} as const;

export const font = {
  display:
    "'Oswald', 'Barlow Condensed', 'Impact', 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif",
  serif: "'Cinzel', 'Songti SC', 'Noto Serif SC', 'SimSun', 'Times New Roman', serif",
  sans: "'Barlow', 'Inter', 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', system-ui, -apple-system, sans-serif",
  mono: "'JetBrains Mono', 'IBM Plex Mono', 'SFMono-Regular', 'Consolas', 'Liberation Mono', monospace",
} as const;

export const fontSize = {
  nano: 'var(--fs-nano)',
  micro: 'var(--fs-micro)',
  xs: 'var(--fs-xs)',
  sm: 'var(--fs-sm)',
  base: 'var(--fs-base)',
  md: 'var(--fs-md)',
  lg: 'var(--fs-lg)',
  xl: 'var(--fs-xl)',
  '2xl': 'var(--fs-2xl)',
  '3xl': 'var(--fs-3xl)',
  '4xl': 'var(--fs-4xl)',
  '5xl': 'var(--fs-5xl)',
} as const;

export const space = {
  0: '0',
  1: '0.25rem',
  2: '0.5rem',
  3: '0.75rem',
  4: '1rem',
  5: '1.25rem',
  6: '1.5rem',
  8: '2rem',
  10: '2.5rem',
  12: '3rem',
  16: '4rem',
  20: '5rem',
  24: '6rem',
  32: '8rem',
} as const;

export const radius = {
  none: '0px',
  xs: '2px',
  sm: '4px',
  md: '8px',
  pill: '999px',
} as const;

export const zIndex = {
  base: 0,
  raised: 10,
  sticky: 100,
  nav: 200,
  overlay: 300,
  modal: 400,
  toast: 500,
  cursor: 600,
} as const;

export const duration = {
  instant: 80,
  fast: 140,
  base: 220,
  slow: 380,
  slower: 640,
} as const;

export const easing = {
  snap: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
  outQuart: 'cubic-bezier(0.25, 1, 0.5, 1)',
  outExpo: 'cubic-bezier(0.16, 1, 0.3, 1)',
  inOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
} as const;

export const layout = {
  container: 1440,
  content: 1200,
  prose: '68ch',
  header: 64,
  navrail: 72,
} as const;

/** `var(--token)` helper so components never hardcode a custom-property name. */
export function v(name: string, fallback?: string): string {
  return fallback ? `var(--${name}, ${fallback})` : `var(--${name})`;
}

/** Number 鈫?px string; keeps inline style math readable. */
export const px = (n: number): string => `${n}px`;

/** Z-index for inline styles. */
export const z = (layer: keyof typeof zIndex): number => zIndex[layer];

