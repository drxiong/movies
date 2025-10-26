<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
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
const DEFAULT_COLUMNS = 3
type MediaRule = { query: string; columns: number; mql?: MediaQueryList }
const mediaRules: MediaRule[] = [
  { query: '(max-width: 640px)', columns: 1 },
  { query: '(max-width: 1024px)', columns: 2 },
]
const columnCount = ref(DEFAULT_COLUMNS)

const canAutoLoad = computed(
  () => props.canLoadMore && !props.isLoadingMore && props.status === 'success',
)

function requestLoadMore() {
  emit('load-more')
}

const masonryColumns = computed(() => {
  const maxColumns = Math.max(1, columnCount.value)
  const totalItems = sortedResults.value.length
  const columns = Math.min(maxColumns, Math.max(1, totalItems))
  const buckets: MovieSummary[][] = Array.from({ length: columns }, () => [])
  sortedResults.value.forEach((movie, index) => {
    buckets[index % columns].push(movie)
  })
  return buckets
})

function updateColumnCount() {
  if (typeof window === 'undefined') {
    columnCount.value = DEFAULT_COLUMNS
    return
  }
  for (const rule of mediaRules) {
    if (rule.mql?.matches) {
      columnCount.value = rule.columns
      return
    }
  }
  columnCount.value = DEFAULT_COLUMNS
}

onMounted(() => {
  if (typeof window === 'undefined') return
  mediaRules.forEach(rule => {
    rule.mql = window.matchMedia(rule.query)
    rule.mql.addEventListener('change', updateColumnCount)
  })
  updateColumnCount()
})

onBeforeUnmount(() => {
  mediaRules.forEach(rule => {
    rule.mql?.removeEventListener('change', updateColumnCount)
  })
})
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
      <div class="results__masonry" :data-columns="columnCount">
        <div
          v-for="(column, columnIndex) in masonryColumns"
          :key="`column-${columnIndex}`"
          class="results__column"
        >
          <RouterLink
            v-for="movie in column"
            :key="movie.id"
            :to="{ name: 'movie-detail', params: { id: movie.id } }"
            class="results__card-link"
          >
            <Card class="results__card" hoverable>
              <div class="results__card-header">
                <WatchlistToggle :movie="movie" source="search" size="small" />
              </div>
              <div class="results__card-body">
                <div class="results__poster">
                  <img
                    v-if="movie.posterPath"
                    :src="`https://image.tmdb.org/t/p/w342${movie.posterPath}`"
                    :alt="`${movie.title} 海报`"
                  >
                  <div v-else class="results__poster--placeholder" aria-hidden="true">No Poster</div>
                </div>
                <div class="results__meta">
                  <h3>{{ movie.title }}</h3>
                  <p class="results__info">
                    <span>{{ movie.releaseDate ? movie.releaseDate.slice(0, 4) : '未知年份' }}</span>
                    <span>评分 {{ movie.voteAverage }}</span>
                  </p>
                  <p class="results__overview">{{ movie.overviewSnippet }}</p>
                </div>
              </div>
            </Card>
          </RouterLink>
        </div>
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

.results__masonry {
  display: flex;
  gap: 1rem;
  width: 100%;
  align-items: flex-start;
}

.results__column {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-width: 0;
}

.results__controls {
  margin-bottom: 0.5rem;
}

.results__card-link {
  text-decoration: none;
  color: inherit;
  display: block;
  margin-bottom: 0;
}

.results__card {
  background-color: var(--color-panel, #f7f8fa);
  display: block;
}

.results__card-body {
  display: flex;
  gap: 1rem;
}

.results__card-header {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 0.5rem;
}

.results__poster {
  width: 110px;
  flex-shrink: 0;

  img {
    width: 100%;
    border-radius: 8px;
    display: block;
  }

  &--placeholder {
    width: 100%;
    height: 160px;
    border-radius: 8px;
    background: var(--color-panel-muted);
    display: grid;
    place-items: center;
    color: var(--color-text-muted);
    font-size: 0.85rem;
  }
}

.results__meta {
  flex: 1;

  h3 {
    margin: 0 0 0.25rem 0;
    font-size: 1.1rem;
  }
}

.results__info {
  display: flex;
  gap: 0.75rem;
  color: var(--color-text-muted);
  margin: 0 0 0.5rem;
}

.results__overview {
  margin: 0;
  color: var(--color-text);
  line-height: 1.5;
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
