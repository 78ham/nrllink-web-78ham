import { onBeforeUnmount, unref, watch } from 'vue';
import type { Ref } from 'vue';

let lockCount = 0;
let previousOverflow = '';
let previousPaddingRight = '';
let paddingApplied = false;

function acquire(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;

  const body = document.body;
  if (!body) return false;

  if (lockCount === 0) {
    previousOverflow = body.style.overflow;
    previousPaddingRight = body.style.paddingRight;

    const scrollbarWidth = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
    body.style.overflow = 'hidden';

    if (scrollbarWidth > 0) {
      const currentPadding = Number.parseFloat(window.getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = `${currentPadding + scrollbarWidth}px`;
      paddingApplied = true;
    } else {
      paddingApplied = false;
    }
  }

  lockCount += 1;
  return true;
}

function release(): void {
  if (lockCount === 0) return;
  lockCount -= 1;
  if (lockCount > 0) return;

  if (typeof document === 'undefined') return;
  const body = document.body;
  if (!body) return;

  body.style.overflow = previousOverflow;
  if (paddingApplied) body.style.paddingRight = previousPaddingRight;
  paddingApplied = false;
}

/**
 * Locks body scrolling while `locked`. Reference-counted so stacked modals
 * keep the lock until the last one closes.
 */
export function useLockBodyScroll(locked: Ref<boolean> | boolean): void {
  let acquired = false;

  const unlock = (): void => {
    if (!acquired) return;
    acquired = false;
    release();
  };

  watch(
    () => unref(locked),
    (value) => {
      if (value) {
        if (acquired) return;
        acquired = acquire();
      } else {
        unlock();
      }
    },
    { flush: 'post', immediate: true },
  );

  onBeforeUnmount(unlock);
}
