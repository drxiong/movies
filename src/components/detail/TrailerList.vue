<script setup lang="ts">
import type { VideoAsset } from '@/types/movies'

defineProps<{
  trailers: VideoAsset[]
  loading?: boolean
}>()
</script>

<template>
  <section class="trailer-section">
    <header class="trailer-section__header">
      <h2>预告片</h2>
      <span v-if="trailers.length" class="trailer-section__count">{{ trailers.length }} 个可用</span>
    </header>

    <div v-if="loading" class="trailer-section__loading">
      <Spin />
      <p>正在获取视频列表…</p>
    </div>

    <p v-else-if="!trailers.length" class="trailer-section__empty">
      暂无官方预告片，稍后再来看看。
    </p>

    <div v-else class="trailer-grid">
      <article v-for="video in trailers" :key="video.id" class="trailer-card">
        <div class="trailer-card__thumb">
          <img
            :src="`https://img.youtube.com/vi/${video.key}/hqdefault.jpg`"
            :alt="`${video.name} 缩略图`"
            loading="lazy"
          >
        </div>
        <div class="trailer-card__meta">
          <h3>{{ video.name }}</h3>
          <a :href="video.url" target="_blank" rel="noreferrer">在 {{ video.site }} 打开</a>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped lang="less">
@import '@/styles/tokens.less';

.trailer-section {
  margin-top: 2rem;
}

.trailer-section__header {
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.trailer-section__count {
  font-size: 0.9rem;
  color: var(--color-text-muted);
}

.trailer-section__loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 1.5rem 0;
  color: var(--color-text-muted);
}

.trailer-section__empty {
  padding: 1rem;
  border-radius: 8px;
  background: var(--color-panel-muted);
  color: var(--color-text-muted);
}

.trailer-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1rem;
}

.trailer-card {
  border-radius: 12px;
  overflow: hidden;
  background: var(--color-panel);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
}

.trailer-card__thumb img {
  width: 100%;
  display: block;
  object-fit: cover;
  aspect-ratio: 16 / 9;
}

.trailer-card__meta {
  padding: 0.75rem 1rem 1.25rem;

  h3 {
    margin: 0 0 0.5rem;
    font-size: 1rem;
  }

  a {
    color: var(--color-primary);
  }
}
</style>
