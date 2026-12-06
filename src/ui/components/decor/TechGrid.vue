<script setup lang="ts">
/* Port of @obsidian/ui TechGrid (React 19) to Vue 3 SFC. */
import { computed } from 'vue';
import { cn } from '../../lib/cn';

const props = withDefaults(
  defineProps<{
    /** Grid cell size in px. Default 64. */
    cell?: number;
    /** Radial mask that fades the grid from the center outward. */
    fade?: boolean;
  }>(),
  {
    cell: 64,
    fade: false,
  },
);

defineOptions({ inheritAttrs: false });

const rootClass = computed(() => cn('ob-decor-grid', props.fade && 'ob-decor-grid--fade'));

const rootStyle = computed(() => ({
  backgroundSize: `${props.cell}px ${props.cell}px`,
}));
</script>

<template>
  <div v-bind="$attrs" aria-hidden="true" :class="rootClass" :style="rootStyle" />
</template>
