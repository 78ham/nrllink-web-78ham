<script setup lang="ts">
import { computed } from 'vue';
import { cn } from '../../lib/cn';

type TimelinePhase = 'done' | 'current' | 'upcoming' | 'locked';

const props = withDefaults(
  defineProps<{
    date: string;
    title: string;
    description?: string;
    tag?: string;
    phase?: TimelinePhase;
    meta?: string;
    last?: boolean;
    href?: string;
  }>(),
  {
    phase: 'upcoming',
    last: false,
  },
);

defineOptions({
  inheritAttrs: false,
});

const rootClass = computed(() =>
  cn(
    'ob-timeline-item',
    `ob-timeline-item--${props.phase}`,
    props.last && 'ob-timeline-item--last',
    props.href && 'ob-timeline-item--interactive',
  ),
);
</script>

<template>
  <li v-bind="$attrs" :class="rootClass">
    <div class="ob-timeline__rail">
      <time class="ob-timeline__date">{{ date }}</time>
      <span class="ob-timeline__node" aria-hidden="true" />
      <span class="ob-timeline__connector" aria-hidden="true" />
    </div>

    <div class="ob-timeline__content">
      <div class="ob-timeline__heading">
        <h3 class="ob-timeline__title">
          <a v-if="href" class="ob-timeline__link" :href="href">{{ title }}</a>
          <template v-else>{{ title }}</template>
        </h3>
        <span v-if="tag" class="ob-timeline__tag">{{ tag }}</span>
      </div>

      <p v-if="description" class="ob-timeline__description">{{ description }}</p>
      <p v-if="meta" class="ob-timeline__meta">{{ meta }}</p>
    </div>
  </li>
</template>
