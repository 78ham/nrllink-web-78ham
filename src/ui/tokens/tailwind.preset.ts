/**
 * OBSIDIAN // Tailwind preset (zero dependencies)
 * ---------------------------------------------------------------------------
 * Type-checks without `tailwindcss` installed: the object is annotated as
 * `Record<string, unknown>` and nothing is imported from Tailwind.
 *
 * Tailwind v3 — tailwind.config.ts
 *   import { obsidianPreset } from './src/tokens/tailwind.preset';
 *   export default {
 *     presets: [obsidianPreset],
 *     content: ['./index.html', './src'],
 *   };
 *
 * Tailwind v4 — bridge the same JS config from CSS
 *   @config "../tailwind.config.js";
 *   (presets array as above), or copy `theme.extend` into an `@theme` block.
 *
 * Conventions
 * - Raw ramps (ink / paper / cyan / amber / lime / red) stay hex, matching
 *   tokens.json, so `/opacity` modifiers keep working.
 * - Semantic colors are `var(--token)`, so `[data-theme='light']` keeps
 *   working. Those cannot take `/opacity`; use the `-dim` tokens instead.
 * - Font sizes carry the token line-height, so `leading-*` is rarely needed.
 * - tokens.css must load before Tailwind utilities.
 * - Ambient/loop timings (pulse, shimmer) have no duration token and use
 *   literals; all other motion values are the literals behind --dur-* / --ease-*.
 */

export const obsidianPreset: Record<string, unknown> = {
  theme: {
    extend: {
      /* ---------------------------------------------------------------------
         COLOR — semantic surfaces + ramps
         --------------------------------------------------------------------- */
      colors: {
        inherit: 'inherit',
        current: 'currentColor',
        transparent: 'transparent',

        // Surfaces / chrome — theme-aware token references.
        canvas: 'var(--bg-canvas)',
        sunken: 'var(--bg-sunken)',
        raised: 'var(--bg-surface-raised)',
        inverse: 'var(--bg-inverse)',
        scrim: 'var(--bg-scrim)',
        overlay: 'var(--bg-overlay)',
        glass: 'var(--bg-glass)',
        surface: {
          DEFAULT: 'var(--bg-surface)',
          raised: 'var(--bg-surface-raised)',
          active: 'var(--bg-surface-active)',
        },

        // Text roles: text-primary / text-secondary / text-muted / text-on-accent.
        primary: 'var(--text-primary)',
        secondary: 'var(--text-secondary)',
        muted: 'var(--text-muted)',
        on: {
          accent: 'var(--text-on-accent)',
          warm: 'var(--text-on-warm)',
          inverse: 'var(--text-inverse)',
        },

        // Hairlines: border-line, border-line-subtle, border-line-strong.
        line: {
          DEFAULT: 'var(--border-default)',
          subtle: 'var(--border-subtle)',
          strong: 'var(--border-strong)',
          active: 'var(--border-active)',
          inverse: 'var(--border-inverse)',
        },
        // Contract spelling alias — yields `border-lineStrong`.
        lineStrong: 'var(--border-strong)',

        // Neutral ink ramp, 50 (lightest) -> 950 (near-black). Extra steps
        // 650/750/850/880 come from tokens.css.
        ink: {
          50: '#f7f7f6',
          100: '#f2f3f2',
          200: '#d2d2d2',
          300: '#ababab',
          400: '#8d8d8d',
          500: '#585858',
          600: '#333333',
          650: '#2e3032',
          700: '#272727',
          750: '#242424',
          800: '#1d1f20',
          850: '#16181a',
          880: '#121314',
          900: '#101112',
          950: '#0a0b0c',
        },

        paper: {
          DEFAULT: '#f2f3f2',
          warm: '#e8e6e3',
        },
        grey: {
          300: '#d2d2d2',
          400: '#ababab',
          500: '#8d8d8d',
          600: '#7a7c7b',
          700: '#565656',
        },

        cyan: {
          300: '#7be7ff',
          400: '#3ad9ff',
          500: '#18d1ff',
          600: '#06bbff',
          900: '#063646',
        },
        amber: {
          300: '#ffd08a',
          400: '#eeb763',
          500: '#e0a04a',
          900: '#3a2a16',
        },
        lime: {
          300: '#c8eb21',
          500: '#8fc31f',
        },
        blue: {
          500: '#3387fb',
        },
        red: {
          500: '#ff5252',
          600: '#e5484d',
          800: '#c7151e',
          950: '#2b0709',
        },

        // Accents / status — semantic token references.
        accent: {
          DEFAULT: 'var(--accent-primary)',
          hover: 'var(--accent-primary-hover)',
          dim: 'var(--accent-primary-dim)',
          line: 'var(--accent-primary-line)',
          glow: 'var(--accent-primary-glow)',
          info: 'var(--accent-info)',
        },
        warm: {
          DEFAULT: 'var(--accent-warm)',
          hover: 'var(--accent-warm-hover)',
          dim: 'var(--accent-warm-dim)',
        },
        info: {
          DEFAULT: 'var(--status-info)',
          dim: 'var(--status-info-dim)',
        },
        danger: {
          DEFAULT: 'var(--status-danger)',
          deep: 'var(--status-danger-deep)',
          dim: 'var(--status-danger-dim)',
        },
        success: {
          DEFAULT: 'var(--status-success)',
          dim: 'var(--status-success-dim)',
        },
        warning: {
          DEFAULT: 'var(--status-warning)',
          dim: 'var(--status-warning-dim)',
        },
        locked: {
          DEFAULT: 'var(--status-locked)',
          dim: 'var(--status-locked-dim)',
        },
      },

      /* ---------------------------------------------------------------------
         TYPE
         --------------------------------------------------------------------- */
      fontFamily: {
        display: [
          'Oswald',
          'Barlow Condensed',
          'Impact',
          'Noto Sans SC',
          'PingFang SC',
          'Microsoft YaHei',
          'sans-serif',
        ],
        serif: ['Cinzel', 'Songti SC', 'Noto Serif SC', 'SimSun', 'Times New Roman', 'serif'],
        sans: [
          'Barlow',
          'Inter',
          'Noto Sans SC',
          'PingFang SC',
          'Microsoft YaHei',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
        mono: [
          'JetBrains Mono',
          'IBM Plex Mono',
          'SFMono-Regular',
          'Consolas',
          'Liberation Mono',
          'monospace',
        ],
      },

      fontSize: {
        nano: ['var(--fs-nano)', { lineHeight: 'var(--lh-normal)' }],
        micro: ['var(--fs-micro)', { lineHeight: 'var(--lh-normal)' }],
        xs: ['var(--fs-xs)', { lineHeight: 'var(--lh-normal)' }],
        sm: ['var(--fs-sm)', { lineHeight: 'var(--lh-normal)' }],
        base: ['var(--fs-base)', { lineHeight: 'var(--lh-normal)' }],
        md: ['var(--fs-md)', { lineHeight: 'var(--lh-normal)' }],
        lg: ['var(--fs-lg)', { lineHeight: 'var(--lh-snug)' }],
        xl: ['var(--fs-xl)', { lineHeight: 'var(--lh-snug)' }],
        '2xl': ['var(--fs-2xl)', { lineHeight: 'var(--lh-tight)' }],
        '3xl': ['var(--fs-3xl)', { lineHeight: 'var(--lh-tight)' }],
        '4xl': ['var(--fs-4xl)', { lineHeight: 'var(--lh-none)' }],
        '5xl': ['var(--fs-5xl)', { lineHeight: 'var(--lh-none)' }],
      },

      lineHeight: {
        none: 'var(--lh-none)',
        tight: 'var(--lh-tight)',
        snug: 'var(--lh-snug)',
        normal: 'var(--lh-normal)',
        relaxed: 'var(--lh-relaxed)',
      },

      letterSpacing: {
        tighter: 'var(--ls-tighter)',
        tight: 'var(--ls-tight)',
        normal: 'var(--ls-normal)',
        wide: 'var(--ls-wide)',
        wider: 'var(--ls-wider)',
        widest: 'var(--ls-widest)',
      },

      /* ---------------------------------------------------------------------
         SPACE / LAYOUT
         --------------------------------------------------------------------- */
      spacing: {
        0: '0px',
        1: 'var(--space-1)',
        2: 'var(--space-2)',
        3: 'var(--space-3)',
        4: 'var(--space-4)',
        5: 'var(--space-5)',
        6: 'var(--space-6)',
        7: '1.75rem',
        8: 'var(--space-8)',
        9: '2.25rem',
        10: 'var(--space-10)',
        11: '2.75rem',
        12: 'var(--space-12)',
        13: '3.25rem',
        14: '3.5rem',
        15: '3.75rem',
        16: 'var(--space-16)',
        17: '4.25rem',
        18: '4.5rem',
        19: '4.75rem',
        20: 'var(--space-20)',
        21: '5.25rem',
        22: '5.5rem',
        23: '5.75rem',
        24: 'var(--space-24)',
        25: '6.25rem',
        26: '6.5rem',
        27: '6.75rem',
        28: '7rem',
        29: '7.25rem',
        30: '7.5rem',
        31: '7.75rem',
        32: 'var(--space-32)',
      },

      maxWidth: {
        container: 'var(--size-container)',
        content: 'var(--size-content)',
        prose: 'var(--size-prose)',
      },

      zIndex: {
        base: 0,
        raised: 10,
        sticky: 100,
        nav: 200,
        overlay: 300,
        modal: 400,
        toast: 500,
        cursor: 600,
      },

      /* ---------------------------------------------------------------------
         SHAPE / ELEVATION
         --------------------------------------------------------------------- */
      borderRadius: {
        // Hard rectangles by default; use rounded-xs / sm / md deliberately.
        DEFAULT: 'var(--radius-none)',
        none: 'var(--radius-none)',
        xs: 'var(--radius-xs)',
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        pill: 'var(--radius-pill)',
        full: '9999px',
      },

      borderWidth: {
        DEFAULT: 'var(--bw-hairline)',
        0: '0px',
        hairline: 'var(--bw-hairline)',
        thick: 'var(--bw-thick)',
        heavy: 'var(--bw-heavy)',
      },

      boxShadow: {
        panel: 'var(--shadow-panel)',
        raised: 'var(--shadow-raised)',
        overlay: 'var(--shadow-overlay)',
        'glow-accent': 'var(--glow-accent)',
        'glow-danger': 'var(--glow-danger)',
        'glow-warm': 'var(--glow-warm)',
        none: 'none',
      },

      /* ---------------------------------------------------------------------
         MOTION
         --------------------------------------------------------------------- */
      transitionDuration: {
        DEFAULT: 'var(--dur-base)',
        instant: 'var(--dur-instant)',
        fast: 'var(--dur-fast)',
        base: 'var(--dur-base)',
        slow: 'var(--dur-slow)',
        slower: 'var(--dur-slower)',
        ambient: 'var(--dur-ambient)',
      },

      transitionTimingFunction: {
        DEFAULT: 'var(--ease-out-quart)',
        snap: 'var(--ease-snap)',
        'out-quart': 'var(--ease-out-quart)',
        'out-expo': 'var(--ease-out-expo)',
        'in-out': 'var(--ease-in-out)',
        linear: 'var(--ease-linear)',
      },

      /* ---------------------------------------------------------------------
         TEXTURE — pair `bg-grid` with [background-size:var(--texture-grid-size)]
         or use the existing .ob-grid-bg utility.
         --------------------------------------------------------------------- */
      backgroundImage: {
        grid:
          'linear-gradient(to right, rgba(255, 255, 255, 0.035) 1px, transparent 1px), ' +
          'linear-gradient(to bottom, rgba(255, 255, 255, 0.035) 1px, transparent 1px)',
        scanline:
          'repeating-linear-gradient(to bottom, rgba(255, 255, 255, 0.026) 0px, ' +
          'rgba(255, 255, 255, 0.026) 1px, transparent 1px, transparent 4px)',
      },

      keyframes: {
        'ob-fade-up': {
          '0%': { opacity: '0', transform: 'translate3d(0, 16px, 0)' },
          '100%': { opacity: '1', transform: 'translate3d(0, 0, 0)' },
        },
        'ob-sweep': {
          '0%': { transform: 'translate3d(-120%, 0, 0) skewX(-16deg)', opacity: '0' },
          '30%': { opacity: '0.55' },
          '100%': { transform: 'translate3d(220%, 0, 0) skewX(-16deg)', opacity: '0' },
        },
        'ob-pulse-ring': {
          '0%': { transform: 'scale(0.82)', opacity: '0.6' },
          '70%': { transform: 'scale(1.65)', opacity: '0' },
          '100%': { transform: 'scale(1.65)', opacity: '0' },
        },
        'ob-shimmer': {
          '0%': { backgroundPosition: '-160% 0' },
          '100%': { backgroundPosition: '260% 0' },
        },
      },

      animation: {
        // 380ms = --dur-slow, cubic-bezier(0.16, 1, 0.3, 1) = --ease-out-expo
        'ob-fade-up': 'ob-fade-up 380ms cubic-bezier(0.16, 1, 0.3, 1) both',
        // 640ms = --dur-slower, cubic-bezier(0.25, 1, 0.5, 1) = --ease-out-quart
        'ob-sweep': 'ob-sweep 640ms cubic-bezier(0.25, 1, 0.5, 1)',
        // Ambient status ring — no duration token; reduced motion is killed
        // globally by tokens.css.
        'ob-pulse-ring': 'ob-pulse-ring 2.4s cubic-bezier(0.25, 1, 0.5, 1) infinite',
        // Skeleton shimmer — background-image must be a gradient.
        'ob-shimmer': 'ob-shimmer 1.6s linear infinite',
      },
    },
  },
};
