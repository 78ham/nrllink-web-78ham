<script setup lang="ts">
import { computed, useAttrs } from 'vue';

defineOptions({
  name: 'TacticalButton',
  inheritAttrs: false,
});

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'warm';
    size?: 'sm' | 'md' | 'lg';
    shape?: 'sharp' | 'chamfer';
    loading?: boolean;
    block?: boolean;
    microLabel?: string;
    href?: string;
    target?: string;
    rel?: string;
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
  }>(),
  {
    variant: 'secondary',
    size: 'md',
    shape: 'sharp',
    loading: false,
    block: false,
    microLabel: undefined,
    href: undefined,
    target: undefined,
    rel: undefined,
    type: 'button',
    disabled: false,
  },
);

const emit = defineEmits<{ click: [event: MouseEvent] }>();

const isLink = computed(() => typeof props.href === 'string' && props.href.length > 0);
const inert = computed(() => props.disabled || props.loading);

const tag = computed(() => (isLink.value ? 'a' : 'button'));

const classes = computed(() => [
  'ob-btn',
  `ob-btn--${props.variant}`,
  `ob-btn--${props.size}`,
  {
    'ob-btn--chamfer': props.shape === 'chamfer',
    'ob-btn--block': props.block,
    'ob-btn--loading': props.loading,
  },
]);

// Native attributes differ per root element; anchoring keeps a single template.
const elementAttrs = computed(() =>
  isLink.value
    ? {
        href: props.href,
        target: props.target,
        rel: props.rel ?? (props.target === '_blank' ? 'noopener noreferrer' : undefined),
      }
    : { type: props.type, disabled: inert.value },
);

// inheritAttrs: false — everything the consumer passes lands on the real root,
// while our own state attributes are applied afterwards so they win.
const attrs = useAttrs();
const rootAttrs = computed(() => ({ ...attrs, ...elementAttrs.value }));

// Loading or disabled must swallow activation before it reaches consumers.
function handleClick(event: MouseEvent) {
  if (inert.value) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  emit('click', event);
}
</script>

<template>
  <component
    :is="tag"
    @click="handleClick"
    v-bind="rootAttrs"
    :class="classes"
    :aria-disabled="inert || undefined"
    :aria-busy="loading || undefined"
  >
    <span class="ob-btn__inner">
      <span
        v-if="$slots.iconLeft"
        class="ob-btn__icon"
        aria-hidden="true"
      >
        <slot name="iconLeft" />
      </span>
      <span class="ob-btn__body">
        <span
          v-if="microLabel"
          class="ob-btn__micro"
        >{{ microLabel }}</span>
        <span class="ob-btn__label"><slot /></span>
      </span>
      <span
        v-if="$slots.iconRight"
        class="ob-btn__icon"
        aria-hidden="true"
      >
        <slot name="iconRight" />
      </span>
    </span>
    <span
      v-if="loading"
      class="ob-btn__spinner"
      aria-hidden="true"
    />
  </component>
</template>
