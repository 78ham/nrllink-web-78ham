import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { Ref } from 'vue';

export interface ScrollSpyOptions {
  rootMargin?: string;
  threshold?: number;
}

/**
 * Tracks which section is currently in the reading band. Returns the topmost
 * visible id, and keeps the previous id while nothing is visible.
 */
export function useScrollSpy(ids: string[], options?: ScrollSpyOptions): Ref<string> {
  const rootMargin = options?.rootMargin ?? '-45% 0px -50% 0px';
  const threshold = options?.threshold ?? 0;

  const activeId = ref('');
  let observer: IntersectionObserver | null = null;
  let generation = 0;
  let stopped = false;

  const stop = (): void => {
    if (!observer) return;
    observer.disconnect();
    observer = null;
  };

  const start = (): void => {
    stop();
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (typeof IntersectionObserver === 'undefined') return;

    const list = ids.slice();
    if (activeId.value && !list.includes(activeId.value)) activeId.value = '';

    const visible = new Set<string>();
    const current = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        if (visible.size === 0) return;

        let bestId = '';
        let bestTop = Number.POSITIVE_INFINITY;
        let bestOrder = Number.POSITIVE_INFINITY;

        for (let index = 0; index < list.length; index += 1) {
          const id = list[index];
          if (!id || !visible.has(id)) continue;
          const element = document.getElementById(id);
          const top = element ? element.getBoundingClientRect().top : Number.POSITIVE_INFINITY;
          if (top < bestTop || (top === bestTop && index < bestOrder)) {
            bestId = id;
            bestTop = top;
            bestOrder = index;
          }
        }

        if (bestId) activeId.value = bestId;
      },
      { rootMargin, threshold },
    );

    observer = current;
    for (const id of list) {
      const element = document.getElementById(id);
      if (element) current.observe(element);
    }
  };

  // Wait for the template to paint before looking sections up.
  const schedule = (): void => {
    generation += 1;
    const token = generation;
    stop();
    void nextTick().then(() => {
      if (stopped || token !== generation) return;
      start();
    });
  };

  onMounted(schedule);

  watch(
    () => [ids.join('\u0000'), options?.rootMargin, options?.threshold] as const,
    () => {
      if (stopped) return;
      schedule();
    },
  );

  onBeforeUnmount(() => {
    stopped = true;
    generation += 1;
    stop();
  });

  return activeId;
}
