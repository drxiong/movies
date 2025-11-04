<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    size?: 'small' | 'medium' | 'large'
    label?: string
  }>(),
  {
    size: 'medium',
    label: '加载中…',
  },
)

const sizeClass = computed(() => `spinner--${props.size}`)
</script>

<template>
  <span class="spinner" :class="sizeClass" role="status" aria-live="polite" :aria-label="label">
    <span class="spinner__circle" aria-hidden="true" />
  </span>
</template>

<style scoped lang="less">
.spinner {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.spinner__circle {
  display: inline-block;
  border-radius: 50%;
  border: 0.2em solid rgba(255, 255, 255, 0.25);
  border-top-color: #fff;
  animation: spin 0.8s linear infinite;
}

.spinner--small .spinner__circle {
  width: 1rem;
  height: 1rem;
  border-width: 0.16em;
}

.spinner--medium .spinner__circle {
  width: 1.5rem;
  height: 1.5rem;
}

.spinner--large .spinner__circle {
  width: 2.25rem;
  height: 2.25rem;
  border-width: 0.28em;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
