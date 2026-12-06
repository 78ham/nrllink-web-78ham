<script setup lang="ts">
import { computed, useAttrs, useSlots } from 'vue';

defineOptions({
  name: 'ObDividerRule',
  inheritAttrs: false,
});

const props = withDefaults(
  defineProps<{
    variant?: 'solid' | 'dashed' | 'double';
    orientation?: 'horizontal' | 'vertical';
    label?: string;
    meta?: string;
    ticks?: boolean;
    accent?: boolean;
  }>(),
  {
    variant: 'solid',
    orientation: 'horizontal',
    label: undefined,
    meta: undefined,
    ticks: false,
    accent: false,
  },
);

const attrs = useAttrs();

const slots = useSlots();

const hasLabel = computed(
  () => props.label !== undefined || slots.default !== undefined,
);

const hasMeta = computed(
  () => typeof props.meta === 'string' && props.meta.length > 0,
);

const ariaLabel = computed(() => {
  const fromAttrs = (attrs as Record<string, unknown>)['aria-label'];
  return (typeof fromAttrs === 'string' ? fromAttrs : undefined) ?? props.label;
});
</script>

<template>
  <div
    role="separator"
    :aria-orientation="orientation"
    :aria-label="ariaLabel"
    :class="[
      'ob-divider',
      `ob-divider--${orientation}`,
      `ob-divider--${variant}`,
      {
        'ob-divider--labeled': hasLabel,
        'ob-divider--ticks': ticks,
        'ob-divider--accent': accent,
      },
      $attrs.class,
    ]"
    :style="$attrs.style"
  >
    <span
      v-if="ticks"
      class="ob-divider__ticks"
      aria-hidden="true"
    />

    <template v-if="hasLabel">
      <span
        class="ob-divider__line"
        aria-hidden="true"
      />
      <span
        class="ob-divider__label"
        aria-hidden="true"
      >
        <template v-if="label">
          {{ label }}
        </template>
        <slot v-else />
        <span
          v-if="hasMeta"
          class="ob-divider__meta"
        >{{ meta }}</span>
      </span>
      <span
        class="ob-divider__line"
        aria-hidden="true"
      />
    </template>
    <span
      v-else
      class="ob-divider__line"
      aria-hidden="true"
    />
  </div>
</template>
