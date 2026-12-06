import { onBeforeUnmount, unref, watch } from 'vue';
import type { Ref } from 'vue';

export interface FocusTrapOptions {
  initialFocus?: Ref<HTMLElement | null>;
  returnFocus?: boolean;
  onEscape?: () => void;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'object',
  'embed',
  'audio[controls]',
  'video[controls]',
  'summary',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

function isFocusable(el: HTMLElement): boolean {
  if (el.hasAttribute('disabled')) return false;
  if (el.getAttribute('aria-hidden') === 'true') return false;
  if (el.tabIndex < 0) return false;
  if (el.hidden) return false;
  if (el.closest('[inert]')) return false;
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden') return false;
  return el.getClientRects().length > 0;
}

function getFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(isFocusable);
}

/**
 * Traps Tab focus inside `targetRef` while `active`, then restores the opener.
 * The container only receives a temporary tabindex="-1" when it has none.
 */
export function useFocusTrap(
  targetRef: Ref<HTMLElement | null>,
  active: Ref<boolean> | boolean,
  options?: FocusTrapOptions,
): void {
  let teardown: (() => void) | null = null;
  let trappedContainer: HTMLElement | null = null;

  const deactivate = (): void => {
    const run = teardown;
    teardown = null;
    trappedContainer = null;
    if (run) run();
  };

  const activate = (container: HTMLElement): void => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const returnFocus = options?.returnFocus !== false;
    let addedTabIndex = false;

    if (!container.hasAttribute('tabindex')) {
      container.setAttribute('tabindex', '-1');
      addedTabIndex = true;
    }

    const preferred = options?.initialFocus?.value;
    if (preferred && container.contains(preferred)) {
      preferred.focus();
    }
    if (!container.contains(document.activeElement)) {
      const items = getFocusable(container);
      if (items.length > 0) items[0]?.focus();
      else container.focus();
    }

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        options?.onEscape?.();
        return;
      }
      if (event.key !== 'Tab') return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;

      const items = getFocusable(container);
      if (items.length === 0) {
        event.preventDefault();
        container.focus();
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement;
      const inside = current instanceof HTMLElement && container.contains(current);

      if (!inside) {
        event.preventDefault();
        if (event.shiftKey) last?.focus();
        else first?.focus();
        return;
      }

      if (event.shiftKey) {
        if (current === first || current === container) {
          event.preventDefault();
          last?.focus();
        }
      } else if (current === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown, true);

    teardown = () => {
      document.removeEventListener('keydown', onKeyDown, true);
      if (addedTabIndex) container.removeAttribute('tabindex');

      if (returnFocus && opener && opener !== document.body && document.contains(opener)) {
        opener.focus();
      }
    };
    trappedContainer = container;
  };

  watch(
    () => [unref(active), targetRef.value] as const,
    ([isActive, container]) => {
      if (!isActive || !container) {
        deactivate();
        return;
      }
      if (teardown && trappedContainer === container) return;
      deactivate();
      activate(container);
    },
    { flush: 'post', immediate: true },
  );

  onBeforeUnmount(deactivate);
}
