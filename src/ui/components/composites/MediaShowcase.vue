<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useAttrs, useId, watch } from 'vue';
import { cn, indexLabel } from '../../lib/cn';

type MediaType = 'image' | 'video';
type MediaRatio = '16/9' | '4/3' | '1/1' | '3/4' | '21/9';
type MediaOverlay = 'vignette' | 'gradient' | 'none';
type MediaStatus = 'loading' | 'ready' | 'error';

interface MediaItem {
  id: string;
  type: MediaType;
  src: string;
  poster?: string;
  alt: string;
  title?: string;
  meta?: string;
  caption?: string;
}

const props = withDefaults(
  defineProps<{
    items: MediaItem[];
    ratio?: MediaRatio;
    focus?: number;
    initialIndex?: number;
    showThumbs?: boolean;
    overlay?: MediaOverlay;
    autoPlay?: boolean;
  }>(),
  {
    ratio: '16/9',
    focus: 50,
    initialIndex: 0,
    showThumbs: false,
    overlay: 'vignette',
    autoPlay: false,
  },
);

const emit = defineEmits<{
  'index-change': [index: number];
}>();

defineOptions({
  name: 'MediaShowcase',
  inheritAttrs: false,
});

const RATIO_CLASS: Record<MediaRatio, string> = {
  '16/9': 'ob-media--r-16x9',
  '4/3': 'ob-media--r-4x3',
  '1/1': 'ob-media--r-1x1',
  '3/4': 'ob-media--r-3x4',
  '21/9': 'ob-media--r-21x9',
};

const SWIPE_THRESHOLD = 40;

function clampIndex(value: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(Math.max(value, 0), total - 1);
}

/** Retry appends a unique query so the browser drops the failed cache entry. */
function withRetry(src: string, stamp: number): string {
  if (stamp <= 0) return src;
  const glue = src.includes('?') ? '&' : '?';
  return `${src}${glue}retry=${stamp}`;
}

const attrs = useAttrs();
const captionId = `${useId()}-caption`;

const total = computed(() => props.items.length);
const index = ref(clampIndex(props.initialIndex, props.items.length));
const status = ref<MediaStatus>('loading');
const retryStamp = ref(0);
const expanded = ref(false);
const captionOverflow = ref(false);
const playing = ref(false);

const videoRef = ref<HTMLVideoElement | null>(null);
const captionRef = ref<HTMLParagraphElement | null>(null);
const drag = ref<{ x: number; y: number; pointerId: number } | null>(null);

const safeIndex = computed(() => clampIndex(index.value, total.value));
const current = computed<MediaItem | undefined>(() => props.items[safeIndex.value]);
const isVideo = computed(() => current.value?.type === 'video');
const focusPercent = computed(() =>
  Number.isFinite(props.focus) ? Math.min(100, Math.max(0, props.focus)) : 50,
);

const classes = computed(() =>
  cn(
    'ob-media',
    RATIO_CLASS[props.ratio],
    !current.value && 'ob-media--empty',
    attrs.class as string | undefined,
  ),
);

const rootAttrs = computed(() => {
  const { class: _ignored, ...rest } = attrs;
  return rest;
});

const groupLabel = computed(() =>
  current.value ? `媒体展示，共 ${total.value} 项` : '媒体展示',
);

const indexText = computed(
  () => `${indexLabel(safeIndex.value + 1)} / ${indexLabel(total.value)}`,
);

let observer: ResizeObserver | null = null;

function thumbPreview(entry: MediaItem): string | undefined {
  return entry.poster ?? (entry.type === 'image' ? entry.src : undefined);
}

// Keep the index in range when the collection shrinks.
watch(total, (next) => {
  index.value = clampIndex(index.value, next);
});

// Emit only after the active index actually moves.
watch(safeIndex, (next, previous) => {
  if (next === previous) return;
  emit('index-change', next);
});

watch(
  [safeIndex, expanded],
  async () => {
    teardownObserver();
    if (expanded.value) return;
    await nextTick();
    measureCaption();
    if (typeof ResizeObserver === 'undefined') return;
    const el = captionRef.value;
    if (!el) return;
    observer = new ResizeObserver(measureCaption);
    observer.observe(el);
  },
  { immediate: true },
);

watch(
  [safeIndex, retryStamp, () => props.autoPlay],
  async () => {
    await nextTick();
    const video = videoRef.value;
    if (!video || !props.autoPlay) return;
    safePlay(video);
  },
  { immediate: true },
);

function measureCaption(): void {
  const el = captionRef.value;
  if (!el) {
    captionOverflow.value = false;
    return;
  }
  captionOverflow.value = el.scrollHeight - el.clientHeight > 1;
}

function teardownObserver(): void {
  observer?.disconnect();
  observer = null;
}

function commitIndex(next: number): void {
  const bounded = clampIndex(next, total.value);
  if (bounded === safeIndex.value) return;
  index.value = bounded;
  status.value = 'loading';
  expanded.value = false;
  captionOverflow.value = false;
  playing.value = false;
}

function handleRetry(): void {
  status.value = 'loading';
  retryStamp.value = Date.now();
}

function safePlay(video: HTMLVideoElement): void {
  try {
    const result = video.play();
    if (result && typeof result.catch === 'function') result.catch(() => undefined);
  } catch {
    /* Media playback can reject on autoplay policies or unsupported sources. */
  }
}

function togglePlayback(): void {
  const video = videoRef.value;
  if (!video) return;
  if (video.paused) {
    safePlay(video);
  } else {
    video.pause();
  }
}

function handleKeydown(event: KeyboardEvent): void {
  if (total.value === 0) return;
  switch (event.key) {
    case 'ArrowLeft':
      event.preventDefault();
      commitIndex(safeIndex.value - 1);
      break;
    case 'ArrowRight':
      event.preventDefault();
      commitIndex(safeIndex.value + 1);
      break;
    case 'Home':
      event.preventDefault();
      commitIndex(0);
      break;
    case 'End':
      event.preventDefault();
      commitIndex(total.value - 1);
      break;
    default:
      break;
  }
}

function handlePointerDown(event: PointerEvent): void {
  if (!current.value) return;
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  const target = event.target as HTMLElement | null;
  if (target?.closest('button, a, input, select, textarea')) return;
  drag.value = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
}

function handlePointerUp(event: PointerEvent): void {
  const start = drag.value;
  if (!start || start.pointerId !== event.pointerId) return;
  drag.value = null;
  const dx = event.clientX - start.x;
  const dy = event.clientY - start.y;
  if (Math.abs(dx) <= SWIPE_THRESHOLD || Math.abs(dx) <= Math.abs(dy)) return;
  commitIndex(dx < 0 ? safeIndex.value + 1 : safeIndex.value - 1);
}

function cancelPointer(): void {
  drag.value = null;
}

function onReady(): void {
  status.value = 'ready';
}

function onError(): void {
  status.value = 'error';
  playing.value = false;
}

onBeforeUnmount(teardownObserver);
</script>

<template>
  <div
    v-bind="rootAttrs"
    :class="classes"
    role="group"
    :aria-roledescription="current ? 'carousel' : undefined"
    :aria-label="groupLabel"
    :tabindex="current ? 0 : undefined"
    @keydown="handleKeydown"
    @pointerdown="handlePointerDown"
    @pointerup="handlePointerUp"
    @pointercancel="cancelPointer"
    @pointerleave="cancelPointer"
  >
    <figure class="ob-media__frame">
      <div class="ob-media__stage">
        <template v-if="current">
          <div
            :class="['ob-media__overlay', `ob-media__overlay--${overlay}`]"
            aria-hidden="true"
          />

          <div v-if="status === 'loading'" class="ob-media__skeleton" aria-hidden="true" />

          <template v-if="status !== 'error'">
            <video
              v-if="isVideo"
              :key="`${current.id}-${retryStamp}`"
              ref="videoRef"
              class="ob-media__media"
              :data-ready="status === 'ready' ? 'true' : 'false'"
              :src="withRetry(current.src, retryStamp)"
              :poster="current.poster"
              :muted="true"
              loop
              playsinline
              preload="metadata"
              :aria-label="current.alt"
              @canplay="onReady"
              @loadeddata="onReady"
              @error="onError"
              @play="playing = true"
              @pause="playing = false"
            />
            <img
              v-else
              :key="`${current.id}-${retryStamp}`"
              class="ob-media__media"
              :data-ready="status === 'ready' ? 'true' : 'false'"
              :src="withRetry(current.src, retryStamp)"
              :alt="current.alt"
              loading="lazy"
              decoding="async"
              :draggable="false"
              :style="{ objectPosition: `${focusPercent}% 50%` }"
              @load="onReady"
              @error="onError"
            />
          </template>

          <div v-if="status === 'error'" class="ob-media__fallback" role="alert">
            <p class="ob-media__signal ob-mono">SIGNAL LOST // 无法载入</p>
            <button type="button" class="ob-media__retry ob-mono" @click="handleRetry">
              重新连接
            </button>
          </div>
        </template>

        <div v-else class="ob-media__empty">
          <span class="ob-mono">NO MEDIA</span>
        </div>
      </div>

      <figcaption v-if="current" class="ob-media__bar">
        <div class="ob-media__info">
          <p class="ob-media__index ob-mono">{{ indexText }}</p>
          <p v-if="current.title" class="ob-media__title">{{ current.title }}</p>
          <p v-if="current.meta" class="ob-media__meta ob-mono">{{ current.meta }}</p>
          <div v-if="current.caption" class="ob-media__caption-block">
            <p
              :id="captionId"
              ref="captionRef"
              class="ob-media__caption"
              :data-expanded="expanded ? 'true' : undefined"
            >
              {{ current.caption }}
            </p>
            <button
              v-if="captionOverflow || expanded"
              type="button"
              class="ob-media__more ob-mono"
              :aria-expanded="expanded"
              :aria-controls="captionId"
              @click="expanded = !expanded"
            >
              {{ expanded ? '收起' : '详情' }}
            </button>
          </div>
        </div>

        <div class="ob-media__actions">
          <button
            v-if="isVideo"
            type="button"
            class="ob-media__play"
            :aria-label="playing ? '暂停视频' : '播放视频'"
            :aria-pressed="playing"
            @click="togglePlayback"
          >
            <svg
              v-if="playing"
              viewBox="0 0 16 16"
              width="13"
              height="13"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M4 3h2.4v10H4zM9.6 3H12v10h-2.4z" fill="currentColor" />
            </svg>
            <svg
              v-else
              viewBox="0 0 16 16"
              width="13"
              height="13"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M5 3.1v9.8l7.4-4.9z" fill="currentColor" />
            </svg>
          </button>
          <button
            type="button"
            class="ob-media__nav"
            aria-label="上一项"
            :disabled="safeIndex === 0"
            @click="commitIndex(safeIndex - 1)"
          >
            <svg
              viewBox="0 0 16 16"
              width="16"
              height="16"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M10 2.5 4.5 8 10 13.5"
                fill="none"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="square"
              />
            </svg>
          </button>
          <button
            type="button"
            class="ob-media__nav"
            aria-label="下一项"
            :disabled="safeIndex === total - 1"
            @click="commitIndex(safeIndex + 1)"
          >
            <svg
              viewBox="0 0 16 16"
              width="16"
              height="16"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M6 2.5 11.5 8 6 13.5"
                fill="none"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="square"
              />
            </svg>
          </button>
        </div>
      </figcaption>

      <span class="ob-media__corner ob-media__corner--tl" aria-hidden="true" />
      <span class="ob-media__corner ob-media__corner--tr" aria-hidden="true" />
      <span class="ob-media__corner ob-media__corner--bl" aria-hidden="true" />
      <span class="ob-media__corner ob-media__corner--br" aria-hidden="true" />
    </figure>

    <div v-if="current && showThumbs" class="ob-media__thumbs" role="group" aria-label="媒体缩略图">
      <button
        v-for="(entry, thumbIndex) in items"
        :key="entry.id"
        type="button"
        class="ob-media__thumb"
        :aria-label="`查看第 ${thumbIndex + 1} 项：${entry.title ?? entry.alt}`"
        :aria-pressed="thumbIndex === safeIndex"
        @click="commitIndex(thumbIndex)"
      >
        <img
          v-if="thumbPreview(entry)"
          :src="thumbPreview(entry)"
          alt=""
          loading="lazy"
          decoding="async"
          :draggable="false"
        />
        <span v-else class="ob-media__thumb-fallback ob-mono">VIDEO</span>
        <span class="ob-media__thumb-index ob-mono" aria-hidden="true">
          {{ indexLabel(thumbIndex + 1) }}
        </span>
      </button>
    </div>

    <div v-if="current" class="ob-sr-only" aria-live="polite" aria-atomic="true">
      {{ `第 ${safeIndex + 1} 项，共 ${total} 项${current.title ? `：${current.title}` : ''}` }}
    </div>
  </div>
</template>
