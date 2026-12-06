<script setup lang="ts">
import { computed } from 'vue';
import { cn, indexLabel } from '../../lib/cn';

type NewsFeedTone = 'default' | 'featured';

const props = withDefaults(
  defineProps<{
    category: string;
    date: string;
    title: string;
    excerpt?: string;
    href?: string;
    pinned?: boolean;
    index?: string | number;
    thumbnail?: string;
    tone?: NewsFeedTone;
  }>(),
  {
    pinned: false,
    tone: 'default',
  },
);

const emit = defineEmits<{
  activate: [];
}>();

defineOptions({
  name: 'NewsFeedCard',
  inheritAttrs: false,
});

/** A link when `href` exists; a button otherwise — never nested interactive nodes. */
const isLink = computed(() => Boolean(props.href));
const isButton = computed(() => !props.href);

const hasMedia = computed(() => Boolean(props.thumbnail));
const hasIndex = computed(() => props.index !== undefined && props.index !== '');

const indexText = computed(() => {
  if (!hasIndex.value) return null;
  return typeof props.index === 'number' ? indexLabel(props.index) : String(props.index);
});

const rootClass = computed(() =>
  cn(
    'ob-newsfeed',
    props.tone === 'featured' && 'ob-newsfeed--featured',
    (isLink.value || isButton.value) && 'ob-newsfeed--interactive',
    isButton.value && 'ob-newsfeed--button',
    hasMedia.value && 'ob-newsfeed--media',
  ),
);

/** Buttons only accept phrasing content, so the body/title fall back to spans. */
const bodyTag = computed(() => (isButton.value ? 'span' : 'div'));
const titleTag = computed(() => (isButton.value ? 'span' : 'h3'));

/** The thumbnail repeats the headline; the media wrapper stays decorative. */
const thumbnailAlt = computed(() => props.title);

function onRootClick(): void {
  if (isButton.value) emit('activate');
}
</script>

<template>
  <component
    :is="isLink ? 'a' : 'button'"
    v-bind="$attrs"
    :class="rootClass"
    :href="isLink ? href : undefined"
    :type="isLink ? undefined : 'button'"
    @click="onRootClick"
  >
    <component :is="bodyTag" class="ob-newsfeed__body">
      <span class="ob-newsfeed__meta">
        <span v-if="indexText" class="ob-newsfeed__index">{{ indexText }}</span>
        <span class="ob-newsfeed__category">{{ category }}</span>
        <span class="ob-newsfeed__sep" aria-hidden="true">·</span>
        <time class="ob-newsfeed__date">{{ date }}</time>
        <span v-if="pinned" class="ob-newsfeed__pinned">PINNED</span>
      </span>

      <component :is="titleTag" class="ob-newsfeed__title">{{ title }}</component>

      <span v-if="excerpt" class="ob-newsfeed__excerpt">{{ excerpt }}</span>

      <span class="ob-newsfeed__more">
        <span>READ MORE</span>
        <span class="ob-newsfeed__arrow" aria-hidden="true">→</span>
      </span>
    </component>

    <span v-if="hasMedia" class="ob-newsfeed__media" aria-hidden="true">
      <img
        :src="thumbnail"
        :alt="thumbnailAlt"
        loading="lazy"
        decoding="async"
        draggable="false"
      />
    </span>
  </component>
</template>
