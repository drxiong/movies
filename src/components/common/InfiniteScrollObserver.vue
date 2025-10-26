<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'

defineOptions({
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    disabled?: boolean
    rootMargin?: string
    threshold?: number
  }>(),
  {
    disabled: false,
    rootMargin: '200px 0px',
    threshold: 0.1,
  },
)

const emit = defineEmits<{
  (e: 'reach-end'): void
}>()

const sentinel = ref<HTMLElement | null>(null)
const supportsObserver = typeof window !== 'undefined' && 'IntersectionObserver' in window
let observer: IntersectionObserver | null = null

function cleanupObserver() {
  if (observer) {
    observer.disconnect()
    observer = null
  }
}

function initObserver() {
  if (!supportsObserver || props.disabled || !sentinel.value) return
  cleanupObserver()
  observer = new IntersectionObserver(
    entries => {
      const entry = entries[0]
      if (!props.disabled && entry?.isIntersecting) {
        emit('reach-end')
      }
    },
    {
      rootMargin: props.rootMargin,
      threshold: props.threshold,
    },
  )
  observer.observe(sentinel.value)
}

watch(
  () => [props.disabled, props.rootMargin, props.threshold, sentinel.value] as const,
  () => {
    cleanupObserver()
    initObserver()
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  cleanupObserver()
})
</script>

<template>
  <div ref="sentinel" class="infinite-scroll-sentinel" v-bind="$attrs" />
</template>

<style scoped>
.infinite-scroll-sentinel {
  width: 100%;
  height: 1px;
}
</style>
