import { onBeforeUnmount, onMounted, ref } from 'vue';
import type { Ref } from 'vue';

/**
 * Live `matchMedia` result. The initial value is always `false` and the real
 * value is read after mount, so SSR markup and hydration stay consistent.
 */
export function useMediaQuery(query: string): Ref<boolean> {
  const matches = ref(false);

  let mql: MediaQueryList | null = null;

  const handleChange = (event: MediaQueryListEvent): void => {
    matches.value = event.matches;
  };

  const cleanup = (): void => {
    if (!mql) return;
    mql.removeEventListener('change', handleChange);
    mql = null;
  };

  onMounted(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;

    mql = window.matchMedia(query);
    matches.value = mql.matches;
    mql.addEventListener('change', handleChange);
  });

  onBeforeUnmount(cleanup);

  return matches;
}
