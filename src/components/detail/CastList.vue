<script setup lang="ts">
import { computed } from 'vue'
import type { CastMember } from '@/types/movies'

const props = defineProps<{
  cast: CastMember[]
  loading?: boolean
}>()

const hasCast = computed(() => props.cast && props.cast.length > 0)

const imageFor = (member: CastMember) =>
  member.profilePath ? `https://image.tmdb.org/t/p/w185${member.profilePath}` : ''
</script>

<template>
  <section class="cast-section">
    <header class="cast-section__header">
      <h2>主要演员</h2>
      <span v-if="hasCast" class="cast-section__count">共 {{ cast.length }} 人</span>
    </header>

    <div v-if="loading" class="cast-section__loading">
      <Spin size="large" />
      <p>正在加载演职员信息…</p>
    </div>

    <p v-else-if="!hasCast" class="cast-section__empty">暂无演员信息。</p>

    <div v-else class="cast-grid">
      <article v-for="member in cast" :key="member.id" class="cast-card">
        <img
          v-if="imageFor(member)"
          :src="imageFor(member)"
          :alt="`${member.name} 剧照`"
          loading="lazy"
        >
        <div v-else class="cast-card__placeholder" aria-hidden="true">No Photo</div>
        <div class="cast-card__info">
          <p class="cast-card__name">{{ member.name }}</p>
          <p class="cast-card__role" v-if="member.character">{{ member.character }}</p>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped lang="less">
@import '@/styles/tokens.less';

.cast-section {
  margin-top: 2rem;
}

.cast-section__header {
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.cast-section__count {
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

.cast-section__loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 2rem 0;
  color: var(--color-text-muted);
}

.cast-section__empty {
  padding: 1rem;
  border-radius: 8px;
  background: var(--color-panel-muted);
  color: var(--color-text-muted);
}

.cast-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
}

.cast-card {
  background: var(--color-panel);
  border-radius: 12px;
  padding: 0.75rem;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.06);
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.cast-card img,
.cast-card__placeholder {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  object-fit: cover;
  background: var(--color-panel-muted);
  flex-shrink: 0;
}

.cast-card__placeholder {
  display: grid;
  place-items: center;
  color: var(--color-text-muted);
  font-size: 0.75rem;
}

.cast-card__name {
  margin: 0;
  font-weight: 600;
}

.cast-card__role {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.85rem;
}
</style>
