/** Tiny class-name joiner. Keeps components dependency-free. */
export type ClassValue =
  | string
  | number
  | null
  | false
  | undefined
  | Record<string, boolean | null | undefined>
  | ClassValue[];

export function cn(...inputs: ClassValue[]): string {
  const out: string[] = [];

  const walk = (value: ClassValue): void => {
    if (!value) return;
    if (typeof value === 'string' || typeof value === 'number') {
      out.push(String(value));
      return;
    }
    if (Array.isArray(value)) {
      value.forEach(walk);
      return;
    }
    if (typeof value === 'object') {
      for (const [key, enabled] of Object.entries(value)) {
        if (enabled) out.push(key);
      }
    }
  };

  inputs.forEach(walk);
  return out.join(' ');
}

/** 3 → "0003"; used for archive numbering and index ticks. */
export const pad = (n: number, width = 2): string => String(n).padStart(width, '0');

/** 1 → "01", 8 → "08" — the system's chapter index convention. */
export const indexLabel = (n: number): string => pad(n, 2);
