import { useMediaQuery } from './useMediaQuery';
import type { Ref } from 'vue';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** `true` when the user asks for reduced motion; updates live. */
export function useReducedMotion(): Ref<boolean> {
  return useMediaQuery(REDUCED_MOTION_QUERY);
}
