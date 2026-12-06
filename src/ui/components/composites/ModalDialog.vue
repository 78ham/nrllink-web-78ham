<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount, type PropType } from 'vue';
import { useFocusTrap } from '@/ui/lib/useFocusTrap';
import { useLockBodyScroll } from '@/ui/lib/useLockBodyScroll';

defineOptions({ name: 'ObModalDialog', inheritAttrs: false });

const props = defineProps({
  open: { type: Boolean, required: true },
  title: { type: String, required: true },
  eyebrow: { type: String, default: undefined },
  code: { type: String, default: undefined },
  size: {
    type: String as PropType<'sm' | 'md' | 'lg' | 'full'>,
    default: 'md',
    validator: (v: string) => ['sm', 'md', 'lg', 'full'].includes(v),
  },
  closeOnBackdrop: { type: Boolean, default: true },
});

const emit = defineEmits<{ (e: 'close'): void }>();

const slots = defineSlots<{
  default?: () => unknown;
  footer?: () => unknown;
}>();

// --- phase machine: closed -> enter -> idle -> exit -> closed ---------------
type Phase = 'closed' | 'enter' | 'idle' | 'exit';

const EXIT_FALLBACK_MS = 280;

const phase = ref<Phase>('closed');
const panelRef = ref<HTMLElement | null>(null);

watch(
  () => props.open,
  (open) => {
    if (open) {
      if (phase.value === 'closed' || phase.value === 'exit') phase.value = 'enter';
    } else if (phase.value !== 'closed') {
      phase.value = 'exit';
    }
  },
  { immediate: true },
);

// One frame in `enter` so the browser paints the hidden state before animating.
watch(
  phase,
  (current) => {
    if (current !== 'enter') return;
    const frame = requestAnimationFrame(() => {
      if (phase.value === 'enter') phase.value = 'idle';
    });
    onCleanupFrame(frame);
  },
  { flush: 'post' },
);

let frameId: number | null = null;
function onCleanupFrame(frame: number) {
  if (frameId !== null) cancelAnimationFrame(frameId);
  frameId = frame;
}
onBeforeUnmount(() => {
  if (frameId !== null) cancelAnimationFrame(frameId);
});

// Unmount after the exit animation, with a timeout fallback for reduced motion.
let exitTimer: number | null = null;
watch(
  phase,
  (current) => {
    if (exitTimer !== null) {
      window.clearTimeout(exitTimer);
      exitTimer = null;
    }
    if (current !== 'exit') return;
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    exitTimer = window.setTimeout(
      () => {
        phase.value = 'closed';
        exitTimer = null;
      },
      reduceMotion ? 0 : EXIT_FALLBACK_MS,
    );
  },
  { flush: 'post' },
);
onBeforeUnmount(() => {
  if (exitTimer !== null) window.clearTimeout(exitTimer);
});

const trapActive = computed(() => props.open && phase.value !== 'closed');

useFocusTrap(panelRef, trapActive, {
  initialFocus: panelRef,
  onEscape: handleClose,
});
useLockBodyScroll(computed(() => props.open));

function handleClose() {
  emit('close');
}

function handleTransitionEnd(event: TransitionEvent) {
  if (
    phase.value !== 'exit' ||
    event.target !== panelRef.value ||
    event.propertyName !== 'opacity'
  ) {
    return;
  }
  if (exitTimer !== null) {
    window.clearTimeout(exitTimer);
    exitTimer = null;
  }
  phase.value = 'closed';
}

// --- identity ---------------------------------------------------------------
let modalSeq = 0;
const titleId = `ob-modal-title-${++modalSeq}`;
const rootAttrs = computed(() => ({
  class: ['ob-modal', `ob-modal--${props.size}`],
}));
</script>

<template>
  <Teleport to="body">
    <div
      v-if="phase !== 'closed'"
      v-bind="$attrs"
      :class="rootAttrs.class"
      :data-phase="phase"
    >
      <div
        class="ob-modal__scrim"
        aria-hidden="true"
        @click="closeOnBackdrop ? handleClose() : undefined"
      />
      <div class="ob-modal__shell">
        <div
          ref="panelRef"
          class="ob-modal__panel"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="titleId"
          tabindex="-1"
          @transitionend="handleTransitionEnd"
        >
          <header class="ob-modal__header">
            <div class="ob-modal__heading">
              <span v-if="eyebrow" class="ob-modal__eyebrow ob-eyebrow">{{ eyebrow }}</span>
              <h2 :id="titleId" class="ob-modal__title ob-display">{{ title }}</h2>
            </div>
            <div class="ob-modal__meta">
              <span v-if="code" class="ob-modal__code ob-mono">{{ code }}</span>
              <button
                type="button"
                class="ob-modal__close"
                aria-label="关闭对话框"
                @click="handleClose"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d="M6 6L18 18M18 6L6 18"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.5"
                  />
                </svg>
              </button>
            </div>
          </header>
          <div class="ob-modal__body"><slot /></div>
          <footer v-if="slots.footer" class="ob-modal__footer"><slot name="footer" /></footer>
        </div>
      </div>
    </div>
  </Teleport>
</template>
