<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const links = [
  { to: '/search', label: '搜索' },
  { to: '/watchlist', label: '待看清单' },
]

function isActive(path: string) {
  return route.path.startsWith(path)
}

function goHome() {
  router.push('/search')
}
</script>

<template>
  <header class="page-header">
    <button class="page-header__brand" type="button" @click="goHome">
      TMDB Explorer
    </button>
    <nav class="page-header__nav" aria-label="主导航">
      <a
        v-for="link in links"
        :key="link.to"
        :href="link.to"
        :class="['page-header__link', { active: isActive(link.to) }]"
        @click.prevent="router.push(link.to)"
      >
        {{ link.label }}
      </a>
    </nav>
  </header>
</template>

<style scoped lang="less">
@import '@/styles/tokens.less';

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 0 0.5rem;
  border-bottom: 1px solid var(--color-border);
}

.page-header__brand {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--color-text);
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 0;
}

.page-header__nav {
  display: flex;
  gap: 0.75rem;
}

.page-header__link {
  padding: 0.4rem 0.8rem;
  border-radius: 999px;
  color: var(--color-text);
  background: transparent;
  border: 1px solid transparent;
  font-size: 0.95rem;
  transition: 0.2s ease;

  &.active {
    border-color: var(--color-primary);
    background: fade(@brand-primary, 12%);
  }

  &:hover,
  &:focus-visible {
    border-color: fade(@brand-primary, 50%);
    background: fade(@brand-primary, 10%);
  }
}

@media (max-width: 640px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
