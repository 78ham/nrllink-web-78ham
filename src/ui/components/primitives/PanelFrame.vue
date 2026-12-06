<script setup lang="ts">
import { computed, useAttrs } from 'vue';
import { cn } from '../../lib/cn';

type PanelFrameVariant = 'solid' | 'glass' | 'outline' | 'sunken';
type PanelFramePadding = 'none' | 'sm' | 'md' | 'lg';
type PanelFrameAccent = 'none' | 'cyan' | 'warm' | 'danger';
type PanelFrameElement = 'div' | 'section' | 'article' | 'aside';

defineOptions({ name: 'PanelFrame', inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    as?: PanelFrameElement;
    variant?: PanelFrameVariant;
    padding?: PanelFramePadding;
    corners?: boolean;
    ticks?: boolean;
    grid?: boolean;
    noise?: boolean;
    scanlines?: boolean;
    interactive?: boolean;
    chamfer?: boolean;
    accent?: PanelFrameAccent;
    title?: string;
    code?: string;
  }>(),
  {
    as: 'div',
    variant: 'solid',
    padding: 'md',
    corners: false,
    ticks: false,
    grid: false,
    noise: false,
    scanlines: false,
    interactive: false,
    chamfer: false,
    accent: 'none',
    title: undefined,
    code: undefined,
  },
);

const attrs = useAttrs();
const slots = defineSlots<{
  default?: () => unknown;
  action?: () => unknown;
}>();

const CORNERS = ['tl', 'tr', 'bl', 'br'] as const;

const hasTitle = computed(() => props.title !== undefined && props.title !== null && props.title !== false);
const hasCode = computed(() => typeof props.code === 'string' && props.code.length > 0);
const hasAction = computed(() => Boolean(slots.action));
const hasHeader = computed(() => hasTitle.value || hasCode.value || hasAction.value);
const hasTexture = computed(() => props.grid || props.noise || props.scanlines);
const hasBody = computed(() => Boolean(slots.default));

const classes = computed(() =>
  cn(
    'ob-panel',
    `ob-panel--${props.variant}`,
    `ob-panel--pad-${props.padding}`,
    {
      'ob-panel--corners': props.corners,
      'ob-panel--ticks': props.ticks,
      'ob-panel--interactive': props.interactive,
      'ob-panel--chamfer': props.chamfer,
    },
    props.accent !== 'none' && `ob-panel--accent-${props.accent}`,
    attrs.class as string | undefined,
  ),
);

const rootAttrs = computed(() => {
  const { class: _ignored, ...rest } = attrs;
  return rest;
});
</script>

<template>
  <component :is="props.as" v-bind="rootAttrs" :class="classes">
    <span v-if="hasTexture" class="ob-panel__textures" aria-hidden="true">
      <span v-if="props.grid" class="ob-panel__grid ob-grid-bg" />
      <span v-if="props.scanlines" class="ob-panel__scanlines ob-scanlines-bg" />
      <span v-if="props.noise" class="ob-panel__noise ob-noise-bg" />
    </span>

    <div v-if="hasHeader" class="ob-panel__header">
      <div v-if="hasTitle" class="ob-panel__title">{{ props.title }}</div>
      <span v-if="hasCode" class="ob-panel__code ob-mono">{{ props.code }}</span>
      <div v-if="hasAction" class="ob-panel__action">
        <slot name="action" />
      </div>
    </div>

    <div v-if="hasBody" class="ob-panel__body">
      <slot />
    </div>

    <template v-if="props.corners">
      <span
        v-for="corner in CORNERS"
        :key="corner"
        aria-hidden="true"
        :class="`ob-panel__corner ob-panel__corner--${corner}`"
      />
    </template>

    <span v-if="props.interactive" class="ob-panel__sweep" aria-hidden="true" />
  </component>
</template>
