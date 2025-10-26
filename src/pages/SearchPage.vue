<script setup lang="ts">
import { computed, ref } from 'vue'
import SearchBar from '@/components/search/SearchBar.vue'
import SearchResultList from '@/components/search/SearchResultList.vue'
import { useSearchStore } from '@/store/searchStore'
import { useNetworkStatus } from '@/composables/useNetworkStatus'
const searchStore = useSearchStore()
const { isOnline } = useNetworkStatus()
const localHint = ref('输入关键词开启搜索')

const searchQuery = computed({
  get: () => searchStore.query,
  set: value => searchStore.setQuery(value),
})

function handleSubmit() {
  if (!searchQuery.value.trim()) {
    localHint.value = '请输入关键词（至少 1 个字符）'
    return
  }
  localHint.value = ''
  void searchStore.performSearch(1)
}

const canLoadMore = computed(() => searchStore.hasMore && searchStore.status === 'success')

function handleLoadMore() {
  if (!canLoadMore.value || searchStore.isLoadingMore) return
  void searchStore.performSearch(searchStore.page + 1, { append: true })
}
</script>

<template>
  <section class="search-page">
    <header class="search-page__header">
      <h1>电影搜索</h1>
      <p class="search-page__subtitle">
        使用 TMDB 数据源查找电影、获取简介与后续操作。
      </p>
    </header>

    <SearchBar
      v-model="searchQuery"
      :loading="searchStore.status === 'loading'"
      :disabled="!isOnline"
      @submit="handleSubmit"
    />

    <p
      v-if="localHint && searchStore.status === 'idle'"
      class="search-page__hint"
    >
      {{ localHint }}
    </p>

    <Alert
      v-if="!isOnline"
      class="search-page__alert"
      type="warning"
      show-icon
    >
      当前处于离线状态，搜索功能不可用。
    </Alert>

    <div class="search-page__results-area" role="region" aria-label="搜索结果">
      <SearchResultList
        :results="searchStore.results"
        :status="searchStore.status"
        :last-submitted-query="searchStore.lastSubmittedQuery"
        :error-message="searchStore.errorMessage"
        :can-load-more="canLoadMore"
        :is-loading-more="searchStore.isLoadingMore"
        @load-more="handleLoadMore"
      />
    </div>
  </section>
</template>

<style scoped lang="less">
.search-page {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  height: calc(100vh - 140px);
}

.search-page__header {
  margin-bottom: 1.5rem;
}

.search-page__subtitle {
  margin: 0.25rem 0 0;
  color: var(--color-text-muted);
}

.search-page__hint {
  margin: 0.75rem 0;
  color: var(--color-text-muted);
}

.search-page__alert {
  margin-top: 1rem;
}

.search-page__results-area {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding-right: 0.25rem;

  /* Subtle scrollbar styling */
  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.12);
    border-radius: 999px;
  }

  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.18) transparent;
}

@media (max-width: 768px) {
  .search-page {
    height: auto;
  }

  .search-page__results-area {
    overflow: visible;
    padding-right: 0;
  }
}
</style>
