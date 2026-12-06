<script setup lang="ts">
/* Port of @obsidian/ui TickRail (React 19) to Vue 3 SFC. */
import { computed } from 'vue';
import { cn } from '../../lib/cn';

type TickRailOrientation = 'horizontal' | 'vertical';

const props = withDefaults(
  defineProps<{
    /** Number of evenly spaced ticks. Default 24. */
    count?: number;
    /** Zero-based index of the cyan active marker. No marker when omitted. */
    active?: number;
    /** Rail direction. Default 'horizontal'. */
    orientation?: TickRailOrientation;
  }>(),
  {
    count: 24,
    active: undefined,
    orientation: 'horizontal',
  },
);

defineOptions({ inheritAttrs: false });

const safeCount = computed(() =>
  Number.isFinite(props.count) ? Math.max(1, Math.trunc(props.count)) : 24,
);

const index = computed(() =>
  props.active === undefined ? -1 : Math.trunc(props.active),
);

const hasActive = computed(
  () =>
    Number.isFinite(index.value) &&
    index.value >= 0 &&
    index.value < safeCount.value,
);

const activePercent = computed(() => ((index.value + 0.5) / safeCount.value) * 100);

const rootClass = computed(() =>
  cn('ob-decor-ticks', `ob-decor-ticks--${props.orientation}`),
);

const rootStyle = computed(() => ({
  '--ob-decor-step': `${100 / safeCount.value}%`,
}));

const activeStyle = computed(() =>
  props.orientation === 'horizontal'
    ? { left: `${activePercent.value}%` }
    : { top: `${activePercent.value}%` },
);
</script>

<template>
  <div v-bind="$attrs" aria-hidden="true" :class="rootClass" :style="rootStyle">
    <span
      v-if="hasActive"
      class="ob-decor-ticks__active"
      :style="activeStyle"
    />
  </div>
</template>
