<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import SortingControls from '@/components/common/SortingControls.vue'
import InfiniteScrollObserver from '@/components/common/InfiniteScrollObserver.vue'
import WatchlistToggle from '@/components/watchlist/WatchlistToggle.vue'
import { useSorting } from '@/composables/useSorting'
import type { MovieSummary } from '@/types/movies'
import type { SearchStatus, SortField } from '@/types/search'

const props = withDefaults(
  defineProps<{
    results: MovieSummary[]
    status: SearchStatus
    lastSubmittedQuery: string
    errorMessage?: string
    canLoadMore?: boolean
    isLoadingMore?: boolean
  }>(),
  {
    canLoadMore: false,
    isLoadingMore: false,
  },
)

const emit = defineEmits<{
  (e: 'load-more'): void
}>()

const searchSortingFields: Array<{ field: SortField; label: string }> = [
  { field: 'relevance', label: '相关度' },
  { field: 'vote', label: '评分' },
  { field: 'year', label: '上映年份' },
  { field: 'title', label: '标题 A-Z' },
] 

const { sortItems } = useSorting('search')
const sortedResults = computed(() => sortItems(props.results))
const showSorting = computed(() => props.status === 'success' && props.results.length > 1)

const canAutoLoad = computed(
  () => props.canLoadMore && !props.isLoadingMore && props.status === 'success',
)

function requestLoadMore() {
  emit('load-more')
}
</script>

<template>
  <section class="results">
    <div v-if="status === 'idle'" class="results__hint">
      输入关键词并点击搜索，即可从 TMDB 获取电影。
    </div>

    <div v-else-if="status === 'loading'" class="results__loading" aria-live="polite">
      <Spin size="large" />
      <p>正在从 TMDB 拉取数据…</p>
    </div>

    <Alert
      v-else-if="status === 'error'"
      type="error"
      show-icon
      closable
      class="results__alert"
    >
      {{ errorMessage || '搜索失败，请稍后再试' }}
    </Alert>

    <div v-else-if="results.length === 0" class="results__empty">
      <p>
        未找到与 “<strong>{{ lastSubmittedQuery }}</strong>” 匹配的影片，换个关键词试试？
      </p>
    </div>

    <div v-else>
      <SortingControls
        v-if="showSorting"
        class="results__controls"
        target="search"
        :fields="searchSortingFields"
      />
      <div class="results__grid">
        <RouterLink
          v-for="movie in sortedResults"
          :key="movie.id"
          :to="{ name: 'movie-detail', params: { id: movie.id } }"
          class="results__card-link"
        >
          <Card class="results__card" hoverable>
            <div class="results__card-content">
              <div class="results__poster">
                <img
                  v-if="movie.posterPath"
                  :src="`https://image.tmdb.org/t/p/w342${movie.posterPath}`"
                  :alt="`${movie.title} 海报`"
                >
                <div v-else class="results__poster--placeholder" aria-hidden="true">No Poster</div>
              </div>
              <div class="results__meta">
                <div class="results__meta-top">
                  <span class="results__year">
                    {{ movie.releaseDate ? movie.releaseDate.slice(0, 4) : '未知年份' }}
                  </span>
                  <WatchlistToggle :movie="movie" source="search" size="small" />
                </div>
                <h3>{{ movie.title }}</h3>
                <p class="results__info">
                  <span class="results__badge">评分 {{ movie.voteAverage }}</span>
                </p>
                <p class="results__overview">{{ movie.overviewSnippet }}</p>
              </div>
            </div>
          </Card>
        </RouterLink>
      </div>
      <div
        v-if="canLoadMore || isLoadingMore"
        class="results__load-more"
      >
        <Spin v-if="isLoadingMore" size="large" />
        <Button v-else type="text" @click="requestLoadMore">加载更多</Button>
      </div>
      <InfiniteScrollObserver
        v-if="canLoadMore || isLoadingMore"
        class="results__sentinel"
        :disabled="!canAutoLoad"
        @reach-end="requestLoadMore"
      />
    </div>
  </section>
</template>

<style scoped lang="less">
@import '@/styles/tokens.less';

.results {
  margin-top: 1.5rem;
  min-height: 200px;
}

.results__hint,
.results__empty {
  color: var(--color-text-muted);
  padding: 1.5rem;
  text-align: center;
}

.results__loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  color: var(--color-text-muted);
  padding: 2rem 0;
}

.results__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.5rem;
}

@media (max-width: 768px) {
  .results__grid {
    grid-template-columns: 1fr;
  }
}

.results__controls {
  margin-bottom: 0.5rem;
}

.results__card-link {
  text-decoration: none;
  color: inherit;
  display: block;
}

.results__card {
  background: linear-gradient(135deg, rgba(26, 32, 44, 0.85), rgba(45, 55, 72, 0.95));
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 20px 35px rgba(15, 23, 42, 0.25);
  border-radius: 20px;
  height: 260px;
  overflow: hidden;
  transition: transform 0.2s ease, box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 30px 40px rgba(15, 23, 42, 0.35);
  }
}

.results__card-content {
  display: flex;
  height: 100%;
  gap: 1.25rem;
  padding: 1.25rem;
}

.results__poster {
  width: 150px;
  flex-shrink: 0;
  border-radius: 16px;
  overflow: hidden;
  position: relative;
  background: rgba(255, 255, 255, 0.04);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  &--placeholder {
    width: 100%;
    height: 100%;
    color: var(--color-text-muted);
    font-size: 0.9rem;
  }
}

.results__meta {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  color: #f7fafc;

  h3 {
    margin: 0.25rem 0 0.5rem;
    font-size: 1.15rem;
  }
}

.results__meta-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

.results__year {
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.results__info {
  margin: 0 0 0.5rem;
}

.results__badge {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.2rem 0.75rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  font-size: 0.85rem;
}

.results__overview {
  margin: 0;
  color: rgba(247, 250, 252, 0.92);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 5;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.results__alert {
  margin-top: 1rem;
}

.results__load-more {
  display: flex;
  justify-content: center;
  margin-top: 1.5rem;
}

.results__sentinel {
  width: 100%;
  height: 1px;
}
</style>
