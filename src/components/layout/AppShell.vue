<script setup lang="ts">
import { computed } from 'vue'
import PageHeader from './PageHeader.vue'
import { useNetworkStatus } from '@/composables/useNetworkStatus'

const { isOnline, isRateLimited, retryAfterSeconds } = useNetworkStatus()

const bannerMessage = computed(() => {
  if (!isOnline.value) {
    return '网络连接不可用，部分功能已离线缓存'
  }
  if (isRateLimited.value) {
    if (retryAfterSeconds.value) {
      return `TMDB API 已限制访问，预计 ${retryAfterSeconds.value}s 后恢复`
    }
    return 'TMDB API 速率受限，稍后将自动重试'
  }
  return ''
})
</script>

<template>
  <div class="app-shell">
    <PageHeader />
    <div v-if="bannerMessage" class="system-banner" :class="{ offline: !isOnline, rate: isRateLimited }">
      {{ bannerMessage }}
    </div>
    <main class="app-shell__main">
      <slot />
    </main>
  </div>
</template>

<style scoped lang="less">
@import '@/styles/tokens.less';

.app-shell__main {
  min-height: calc(100vh - 140px);
}

.system-banner {
  margin: 1rem 0;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  background: fade(@brand-secondary, 15%);
  color: var(--color-text);
  border: 1px solid fade(@border-color, 60%);

  &.offline {
    background: fade(@danger-color, 10%);
    border-color: fade(@danger-color, 40%);
  }

  &.rate {
    background: fade(@warning-color, 10%);
    border-color: fade(@warning-color, 40%);
  }
}
</style>
