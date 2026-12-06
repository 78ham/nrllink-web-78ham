<script setup lang="ts">
/* Port of @obsidian/ui CornerMarks (React 19) to Vue 3 SFC. */
import { computed } from 'vue';
import { cn } from '../../lib/cn';

type CornerMarksColor = 'default' | 'accent';

const props = withDefaults(
  defineProps<{
    /** Distance from each edge in px. Default 0. */
    inset?: number;
    /** Arm length of each L-mark in px. Default 16. */
    size?: number;
    /** Hairline tone: neutral border or cyan accent. Default 'default'. */
    color?: CornerMarksColor;
  }>(),
  {
    inset: 0,
    size: 16,
    color: 'default',
  },
);

defineOptions({ inheritAttrs: false });

const rootClass = computed(() =>
  cn('ob-decor-corners', props.color === 'accent' && 'ob-decor-corners--accent'),
);

const rootStyle = computed(() => ({
  '--ob-decor-inset': `${props.inset}px`,
  '--ob-decor-mark-size': `${props.size}px`,
}));
</script>

<template>
  <div v-bind="$attrs" aria-hidden="true" :class="rootClass" :style="rootStyle">
    <span class="ob-decor-corners__mark ob-decor-corners__mark--tl" />
    <span class="ob-decor-corners__mark ob-decor-corners__mark--tr" />
    <span class="ob-decor-corners__mark ob-decor-corners__mark--bl" />
    <span class="ob-decor-corners__mark ob-decor-corners__mark--br" />
  </div>
</template>
