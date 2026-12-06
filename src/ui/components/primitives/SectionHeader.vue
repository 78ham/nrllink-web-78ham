<script setup lang="ts">
/* Port of @obsidian/ui SectionHeader (React 19) to Vue 3 SFC. */
import { computed, useSlots } from 'vue';
import { cn, indexLabel } from '../../lib/cn';

type SectionHeaderAlign = 'left' | 'center' | 'split';
type SectionHeaderHeading = 'h1' | 'h2' | 'h3';

const props = withDefaults(
  defineProps<{
    index?: string | number;
    title: string;
    subtitle?: string;
    eyebrow?: string;
    align?: SectionHeaderAlign;
    as?: SectionHeaderHeading;
    divider?: boolean;
  }>(),
  {
    index: undefined,
    subtitle: undefined,
    eyebrow: undefined,
    align: 'left',
    as: 'h2',
    divider: false,
  },
);

defineOptions({ inheritAttrs: false });

const slots = useSlots();

const indexText = computed<string | null>(() => {
  if (props.index === undefined || props.index === null || props.index === '') return null;
  return typeof props.index === 'number' ? indexLabel(props.index) : props.index;
});

const hasEyebrow = computed(() => typeof props.eyebrow === 'string' && props.eyebrow.length > 0);
const hasSubtitle = computed(() => typeof props.subtitle === 'string' && props.subtitle.length > 0);
const hasAction = computed(() => Boolean(slots.action));
const hasMeta = computed(() => indexText.value !== null || hasEyebrow.value);

const rootClass = computed(() =>
  cn(
    'ob-section-header',
    `ob-section-header--${props.align}`,
    `ob-section-header--as-${props.as}`,
    {
      'ob-section-header--divided': props.divider,
      'ob-section-header--actioned': hasAction.value,
    },
  ),
);
</script>

<template>
  <header v-bind="$attrs" :class="rootClass">
    <div v-if="hasMeta" class="ob-section-header__meta">
      <span v-if="indexText !== null" class="ob-section-header__index">{{ indexText }}</span>
      <span
        v-if="indexText !== null"
        class="ob-section-header__index-rule"
        aria-hidden="true"
      />
      <span v-if="hasEyebrow" class="ob-section-header__eyebrow">{{ eyebrow }}</span>
      <span class="ob-section-header__meta-rule" aria-hidden="true" />
    </div>

    <div class="ob-section-header__main">
      <div class="ob-section-header__text">
        <component :is="as" class="ob-section-header__title">{{ title }}</component>
        <p v-if="hasSubtitle" class="ob-section-header__subtitle">{{ subtitle }}</p>
      </div>
      <div v-if="hasAction" class="ob-section-header__action">
        <slot name="action" />
      </div>
    </div>

    <span v-if="divider" class="ob-section-header__divider" aria-hidden="true" />
  </header>
</template>
