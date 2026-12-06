<script setup lang="ts">
/* Port of @obsidian/ui ChapterNav (React 19) to Vue 3 SFC. */
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
import { cn, indexLabel } from '../../lib/cn';
import { useFocusTrap } from '@/ui/lib/useFocusTrap';
import { useLockBodyScroll } from '@/ui/lib/useLockBodyScroll';

export interface ChapterNavItem {
  id: string;
  label: string;
  sublabel?: string;
  index?: string;
}

type ChapterNavOrientation = 'rail' | 'top';

const props = withDefaults(
  defineProps<{
    items: ChapterNavItem[];
    activeId?: string;
    orientation?: ChapterNavOrientation;
    sticky?: boolean;
    label?: string;
  }>(),
  {
    activeId: undefined,
    orientation: 'rail',
    sticky: false,
    label: undefined,
  },
);

const emit = defineEmits<{
  change: [id: string];
}>();

defineOptions({ name: 'ObChapterNav', inheritAttrs: false });

// Mobile sheet state. Above 900px the CSS hides the toggle and the sheet, so
// this only ever matters on small viewports.
const sheetOpen = ref(false);

const baseId = useId().replace(/:/g, '');
const sheetId = `ob-chapter-nav-sheet-${baseId}`;
const navLabel = computed(() => props.label ?? '章节导航');

const sheetPanelRef = ref<HTMLElement | null>(null);
const listRef = ref<HTMLOListElement | null>(null);
const itemRefs = new Map<string, HTMLAnchorElement>();

function closeSheet(): void {
  sheetOpen.value = false;
}

// --- mobile sheet a11y: focus trap (Tab + Esc) and body scroll lock ---------
useFocusTrap(sheetPanelRef, sheetOpen, {
  returnFocus: true,
  onEscape: closeSheet,
});

useLockBodyScroll(sheetOpen);

// The source moves initial focus to the first link in the sheet. The trap only
// guarantees the container is focused, so pin the first link once it exists.
watch(
  [sheetOpen, sheetPanelRef],
  ([open, panel]) => {
    if (!open || !panel) return;
    const firstLink = panel.querySelector<HTMLElement>('a[href]');
    firstLink?.focus();
  },
  { flush: 'post' },
);

// Collapse the sheet when the viewport grows past the mobile breakpoint.
let desktopMql: MediaQueryList | null = null;

function handleBreakpoint(event: MediaQueryListEvent): void {
  if (event.matches) sheetOpen.value = false;
}

watch(
  sheetOpen,
  (open) => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;

    if (!open) {
      if (desktopMql) {
        desktopMql.removeEventListener('change', handleBreakpoint);
        desktopMql = null;
      }
      return;
    }

    if (desktopMql) return;
    desktopMql = window.matchMedia('(min-width: 901px)');
    desktopMql.addEventListener('change', handleBreakpoint);
    // The sheet may already be on a desktop width when it opens.
    if (desktopMql.matches) sheetOpen.value = false;
  },
  { flush: 'post' },
);

onBeforeUnmount(() => {
  if (desktopMql) {
    desktopMql.removeEventListener('change', handleBreakpoint);
    desktopMql = null;
  }
});

// Keep the active top item inside the horizontal scroller.
let scrollFrame = 0;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

watch(
  [() => props.activeId, () => props.items, () => props.orientation],
  ([activeId, , orientation]) => {
    if (typeof window === 'undefined') return;
    if (orientation !== 'top' || !activeId) return;

    nextTick(() => {
      const list = listRef.value;
      const link = itemRefs.get(activeId);
      if (!list || !link) return;

      const listRect = list.getBoundingClientRect();
      const linkRect = link.getBoundingClientRect();
      if (linkRect.width === 0) return;

      const delta = linkRect.left - listRect.left - (listRect.width - linkRect.width) / 2;
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
      scrollFrame = window.requestAnimationFrame(() => {
        list.scrollTo({
          left: Math.max(0, list.scrollLeft + delta),
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        });
        scrollFrame = 0;
      });
    });
  },
  { flush: 'post' },
);

onBeforeUnmount(() => {
  if (typeof window !== 'undefined' && scrollFrame) window.cancelAnimationFrame(scrollFrame);
});

function setItemRef(id: string, node: Element | null): void {
  if (node instanceof HTMLAnchorElement) itemRefs.set(id, node);
  else itemRefs.delete(id);
}

function toggleSheet(): void {
  sheetOpen.value = !sheetOpen.value;
}

function handleNavigate(event: MouseEvent, id: string, fromSheet: boolean): void {
  emit('change', id);
  // Inline links keep the browser's native hash scroll (global CSS smooths it).
  if (!fromSheet) return;

  event.preventDefault();
  sheetOpen.value = false;

  if (typeof document === 'undefined') return;
  const target = document.getElementById(id);
  window.history.replaceState(null, '', `#${id}`);
  if (!target) return;

  // One frame later the body lock is released, so smooth scrolling can start.
  nextTick(() => {
    window.requestAnimationFrame(() => {
      target.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  });
}

function handleListKeydown(event: KeyboardEvent): void {
  if (props.orientation !== 'top') return;

  const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
  if (!keys.includes(event.key)) return;

  const links = Array.from(
    (event.currentTarget as HTMLOListElement).querySelectorAll<HTMLAnchorElement>('a[href]'),
  );
  if (links.length === 0) return;

  const currentIndex = links.indexOf(document.activeElement as HTMLAnchorElement);
  if (currentIndex === -1) return;

  let nextIndex = currentIndex;
  if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + links.length) % links.length;
  else if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % links.length;
  else if (event.key === 'Home') nextIndex = 0;
  else nextIndex = links.length - 1;

  event.preventDefault();
  links[nextIndex]?.focus();
}

const rootClass = computed(() =>
  cn(
    'ob-chapter-nav',
    `ob-chapter-nav--${props.orientation}`,
    props.sticky && 'ob-chapter-nav--sticky',
  ),
);

const toggleLabel = computed(() => `${sheetOpen.value ? '关闭' : '打开'}${navLabel.value}`);
</script>

<template>
  <nav
    :class="rootClass"
    :aria-label="navLabel"
    :data-orientation="orientation"
    v-bind="$attrs"
  >
    <ol ref="listRef" class="ob-chapter-nav__list" @keydown="handleListKeydown">
      <li
        v-for="(item, position) in items"
        :key="item.id"
        :class="
          cn('ob-chapter-nav__item', item.id === activeId && 'ob-chapter-nav__item--active')
        "
      >
        <a
          :ref="(node) => setItemRef(item.id, node)"
          class="ob-chapter-nav__link"
          :href="`#${item.id}`"
          :aria-current="item.id === activeId ? 'true' : undefined"
          @click="handleNavigate($event, item.id, false)"
        >
          <span class="ob-chapter-nav__index ob-mono" aria-hidden="true">
            {{ item.index ?? indexLabel(position + 1) }}
          </span>
          <span class="ob-chapter-nav__text">
            <span class="ob-chapter-nav__label">{{ item.label }}</span>
            <span v-if="item.sublabel" class="ob-chapter-nav__sublabel ob-mono">
              {{ item.sublabel }}
            </span>
          </span>
        </a>
      </li>
    </ol>
  </nav>

  <button
    type="button"
    class="ob-chapter-nav__toggle"
    :aria-expanded="sheetOpen"
    :aria-controls="sheetId"
    aria-haspopup="dialog"
    :aria-label="toggleLabel"
    @click="toggleSheet"
  >
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path
        v-if="sheetOpen"
        d="M5 5l10 10M15 5L5 15"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
      />
      <path v-else d="M4 6h12M4 10h12M4 14h12" fill="none" stroke="currentColor" stroke-width="1.5" />
    </svg>
  </button>

  <div v-if="sheetOpen" class="ob-chapter-nav__sheet">
    <div class="ob-chapter-nav__scrim" aria-hidden="true" @click="closeSheet" />
    <div
      ref="sheetPanelRef"
      :id="sheetId"
      class="ob-chapter-nav__sheet-panel"
      role="dialog"
      aria-modal="true"
      :aria-label="navLabel"
    >
      <div class="ob-chapter-nav__sheet-head">
        <div class="ob-chapter-nav__sheet-heading">
          <p class="ob-chapter-nav__sheet-eyebrow ob-mono" aria-hidden="true">INDEX</p>
          <p class="ob-chapter-nav__sheet-title">{{ navLabel }}</p>
        </div>
        <button
          type="button"
          class="ob-chapter-nav__sheet-close"
          aria-label="关闭章节导航"
          @click="closeSheet"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M3 3l10 10M13 3L3 13" fill="none" stroke="currentColor" stroke-width="1.5" />
          </svg>
        </button>
      </div>

      <ol class="ob-chapter-nav__sheet-list">
        <li
          v-for="(item, position) in items"
          :key="item.id"
          :class="
            cn('ob-chapter-nav__sheet-item', item.id === activeId && 'ob-chapter-nav__sheet-item--active')
          "
        >
          <a
            class="ob-chapter-nav__sheet-link"
            :href="`#${item.id}`"
            :aria-current="item.id === activeId ? 'true' : undefined"
            @click="handleNavigate($event, item.id, true)"
          >
            <span class="ob-chapter-nav__sheet-index" aria-hidden="true">
              {{ item.index ?? indexLabel(position + 1) }}
            </span>
            <span class="ob-chapter-nav__sheet-text">
              <span class="ob-chapter-nav__sheet-label">{{ item.label }}</span>
              <span v-if="item.sublabel" class="ob-chapter-nav__sheet-sublabel">
                {{ item.sublabel }}
              </span>
            </span>
          </a>
        </li>
      </ol>
    </div>
  </div>
</template>
