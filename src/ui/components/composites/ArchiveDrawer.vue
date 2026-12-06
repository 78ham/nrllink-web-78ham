<script setup lang="ts">
/* Port of @obsidian/ui ArchiveDrawer (React 19) to Vue 3 SFC. */
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  useId,
  useSlots,
  watch,
  type CSSProperties,
} from 'vue';
import { useFocusTrap } from '@/ui/lib/useFocusTrap';
import { useLockBodyScroll } from '@/ui/lib/useLockBodyScroll';

type ArchiveDrawerSide = 'right' | 'left';

const props = withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    eyebrow?: string;
    code?: string;
    side?: ArchiveDrawerSide;
    width?: number | string;
  }>(),
  {
    eyebrow: undefined,
    code: undefined,
    side: 'right',
    width: undefined,
  },
);

const emit = defineEmits<{
  close: [];
}>();

defineOptions({ inheritAttrs: false });

/** Keep in sync with `--local-drawer-exit` in ArchiveDrawer.css. */
const EXIT_MS = 280;

const slots = useSlots();

const titleId = useId();
const panelRef = ref<HTMLElement | null>(null);

// The portal is client-only: render nothing until mounted to stay SSR-safe.
const portalReady = ref(false);
const mounted = ref(false);
const entered = ref(false);

const hasEyebrow = computed(() => typeof props.eyebrow === 'string' && props.eyebrow.length > 0);
const hasCode = computed(() => typeof props.code === 'string' && props.code.length > 0);
const hasFooter = computed(() => Boolean(slots.footer));

const sizeStyle = computed<CSSProperties | undefined>(() => {
  if (props.width === undefined) return undefined;
  return {
    '--local-drawer-width': typeof props.width === 'number' ? `${props.width}px` : props.width,
  } as CSSProperties;
});

const handleClose = (): void => {
  emit('close');
};

let enterOuter = 0;
let enterInner = 0;
let exitTimer = 0;

function cancelFrames(): void {
  if (typeof window === 'undefined') return;
  if (enterOuter) window.cancelAnimationFrame(enterOuter);
  if (enterInner) window.cancelAnimationFrame(enterInner);
  enterOuter = 0;
  enterInner = 0;
}

function clearExitTimer(): void {
  if (typeof window === 'undefined' || !exitTimer) return;
  window.clearTimeout(exitTimer);
  exitTimer = 0;
}

onMounted(() => {
  portalReady.value = true;
});

watch(
  [() => props.open, portalReady],
  ([isOpen, ready]) => {
    if (!ready) return;
    clearExitTimer();

    if (isOpen) {
      mounted.value = true;
      // Two frames guarantee the closed state is painted before the slide-in.
      cancelFrames();
      if (typeof window === 'undefined') {
        entered.value = true;
        return;
      }
      enterOuter = window.requestAnimationFrame(() => {
        enterInner = window.requestAnimationFrame(() => {
          entered.value = true;
        });
      });
      return;
    }

    entered.value = false;
    cancelFrames();
    if (!mounted.value) return;
    if (typeof window === 'undefined') {
      mounted.value = false;
      return;
    }
    exitTimer = window.setTimeout(() => {
      mounted.value = false;
      exitTimer = 0;
    }, EXIT_MS);
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  cancelFrames();
  clearExitTimer();
});

useFocusTrap(
  panelRef,
  computed(() => mounted.value),
  {
    initialFocus: panelRef,
    returnFocus: true,
    onEscape: handleClose,
  },
);

useLockBodyScroll(computed(() => props.open || mounted.value));
</script>

<template>
  <Teleport v-if="portalReady && mounted" to="body">
    <div
      class="ob-drawer"
      :data-side="side"
      :data-entered="open && entered ? 'true' : 'false'"
      :style="sizeStyle"
    >
      <div class="ob-drawer__scrim" aria-hidden="true" @click="handleClose" />
      <div class="ob-drawer__wrap">
        <div
          ref="panelRef"
          v-bind="$attrs"
          class="ob-drawer__panel"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="titleId"
          tabindex="-1"
        >
          <header class="ob-drawer__header">
            <div class="ob-drawer__heading">
              <span v-if="hasEyebrow" class="ob-drawer__eyebrow ob-eyebrow">{{ eyebrow }}</span>
              <h2 :id="titleId" class="ob-drawer__title ob-display">{{ title }}</h2>
            </div>
            <div class="ob-drawer__meta">
              <span v-if="hasCode" class="ob-drawer__code ob-mono">{{ code }}</span>
              <button
                type="button"
                class="ob-drawer__close"
                aria-label="关闭档案"
                @click="handleClose"
              >
                <svg
                  viewBox="0 0 16 16"
                  width="16"
                  height="16"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d="M3 3L13 13M13 3L3 13"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.5"
                    stroke-linecap="square"
                  />
                </svg>
              </button>
            </div>
          </header>
          <div class="ob-drawer__body">
            <slot />
          </div>
          <footer v-if="hasFooter" class="ob-drawer__footer">
            <slot name="footer" />
          </footer>
        </div>
      </div>
    </div>
  </Teleport>
</template>
