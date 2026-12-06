<script setup lang="ts">
/* Port of @obsidian/ui Crosshair (React 19) to Vue 3 SFC. */
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    /** Reticle box size in px. Default 48. */
    size?: number;
    /** Mono caption rendered under the reticle. */
    label?: string;
  }>(),
  {
    size: 48,
    label: undefined,
  },
);

defineOptions({ inheritAttrs: false });

const rootStyle = computed(() => ({
  width: `${props.size}px`,
  height: `${props.size}px`,
}));
</script>

<template>
  <span v-bind="$attrs" aria-hidden="true" class="ob-decor-crosshair" :style="rootStyle">
    <svg class="ob-decor-crosshair__svg" viewBox="0 0 100 100" fill="none">
      <g class="ob-decor-crosshair__arms">
        <path d="M50 3v29M50 68v29M3 50h29M68 50h29" />
      </g>
      <circle cx="50" cy="50" r="9" />
      <g class="ob-decor-crosshair__corners">
        <path d="M3 13V3h10" />
        <path d="M87 3h10v10" />
        <path d="M97 87v10H87" />
        <path d="M13 97H3V87" />
      </g>
    </svg>
    <span v-if="label" class="ob-decor-crosshair__label" aria-hidden="true">{{ label }}</span>
  </span>
</template>
