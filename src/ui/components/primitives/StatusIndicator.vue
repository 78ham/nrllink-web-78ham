<script setup>
defineOptions({ name: 'StatusIndicator', inheritAttrs: false })

defineProps({
  state: {
    type: String,
    default: 'online',
    validator: (value) => ['online', 'active', 'pending', 'ended', 'locked', 'danger'].includes(value)
  },
  label: { type: String, required: true },
  detail: { type: String, default: undefined },
  pulse: { type: Boolean, default: false },
  size: {
    type: String,
    default: 'md',
    validator: (value) => ['sm', 'md'].includes(value)
  },
  invert: { type: Boolean, default: false }
})
</script>

<template>
  <div
    v-bind="$attrs"
    class="ob-status"
    :class="[
      `ob-status--${state}`,
      `ob-status--${size}`,
      { 'ob-status--pulse': pulse, 'ob-status--invert': invert }
    ]"
    :role="pulse ? 'status' : undefined"
    :aria-live="pulse ? 'polite' : undefined"
  >
    <span class="ob-status__dot" aria-hidden="true" />
    <span class="ob-status__text">
      <span class="ob-status__label">{{ label }}</span>
      <span v-if="detail" class="ob-status__detail">{{ detail }}</span>
    </span>
  </div>
</template>
