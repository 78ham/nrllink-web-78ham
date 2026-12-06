import { onBeforeUnmount, shallowRef, unref, watch } from 'vue';
import type { Ref } from 'vue';
import { useReducedMotion } from './useReducedMotion';

const REVEAL_ATTRIBUTE = 'data-reveal';
const REVEALED_ATTRIBUTE = 'data-revealed';

/**
 * One-shot scroll reveal for `[data-reveal]` descendants. Under reduced
 * motion every target is revealed immediately without observing anything.
 */
export function useRevealOnScroll<T extends HTMLElement = HTMLElement>(): Ref<T | null> {
  const root = shallowRef<T | null>(null);
  const reducedMotion = useReducedMotion();

  let observer: IntersectionObserver | null = null;

  const disconnect = (): void => {
    if (!observer) return;
    observer.disconnect();
    observer = null;
  };

  const revealAll = (container: HTMLElement): void => {
    const targets = container.querySelectorAll<HTMLElement>(`[${REVEAL_ATTRIBUTE}]`);
    targets.forEach((target) => target.setAttribute(REVEALED_ATTRIBUTE, 'true'));
  };

  const start = (container: HTMLElement): void => {
    disconnect();
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    if (unref(reducedMotion) || typeof IntersectionObserver === 'undefined') {
      revealAll(container);
      return;
    }

    const targets = Array.from(container.querySelectorAll<HTMLElement>(`[${REVEAL_ATTRIBUTE}]`));
    const current = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute(REVEALED_ATTRIBUTE, 'true');
          current.unobserve(entry.target);
        }
      },
      { threshold: 0.01, rootMargin: '0px 0px -6% 0px' },
    );

    observer = current;
    for (const target of targets) {
      if (target.getAttribute(REVEALED_ATTRIBUTE) === 'true') continue;
      current.observe(target);
    }
  };

  watch(
    () => root.value,
    (container) => {
      if (container) start(container);
      else disconnect();
    },
    { flush: 'post', immediate: true },
  );

  watch(reducedMotion, (reduced) => {
    const container = root.value;
    if (!container) return;
    if (reduced) {
      disconnect();
      revealAll(container);
    } else {
      start(container);
    }
  });

  onBeforeUnmount(disconnect);

  return root as Ref<T | null>;
}
