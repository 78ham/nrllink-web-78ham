<script setup lang="ts">
import { computed } from 'vue'

type TagBadgeTone = 'neutral' | 'cyan' | 'warm' | 'danger' | 'success' | 'info' | 'locked'
type TagBadgeVariant = 'outline' | 'solid' | 'subtle'
type TagBadgeSize = 'xs' | 'sm' | 'md'

defineOptions({
  name: 'TagBadge',
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    /** Semantic color family. */
    tone?: TagBadgeTone
    /** Skin: hairline box, tinted block, or bare text. */
    variant?: TagBadgeVariant
    /** Type/padding scale. */
    size?: TagBadgeSize
    /** Leading status square. */
    dot?: boolean
    /** Kill the chamfer and keep a hard rectangle. */
    square?: boolean
  }>(),
  {
    tone: 'neutral',
    variant: 'outline',
    size: 'sm',
    dot: false,
    square: false,
  },
)

// Same class order as the TSX source; consumer class from $attrs lands last.
const classes = computed(() => [
  'ob-tag',
  `ob-tag--${props.tone}`,
  `ob-tag--${props.variant}`,
  `ob-tag--${props.size}`,
  ...(props.square ? ['ob-tag--square'] : []),
])
</script>

<template>
  <span
    :class="classes"
    v-bind="$attrs"
  >
    <span
      v-if="dot"
      class="ob-tag__dot"
      aria-hidden="true"
    />
    <span class="ob-tag__label"><slot /></span>
  </span>
</template>
