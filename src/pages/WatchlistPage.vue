<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { Modal } from 'view-ui-plus'
import SortingControls from '@/components/common/SortingControls.vue'
import WatchlistToggle from '@/components/watchlist/WatchlistToggle.vue'
import WatchLottery from '@/components/watchlist/WatchLottery.vue'
import { useWatchlistStore } from '@/store/watchlistStore'
import { useSorting } from '@/composables/useSorting'
import type { SortField } from '@/types/search'

const watchlistStore = useWatchlistStore()
const { sortItems } = useSorting('watchlist')

const watchlistSortingFields: Array<{ field: SortField; label: string }> = [
  { field: 'addedAt', label: '最近添加' },
  { field: 'vote', label: '评分' },
  { field: 'year', label: '上映年份' },
  { field: 'title', label: '标题 A-Z' },
]

const sortableItems = computed(() =>
  watchlistStore.items.map(item => ({
    ...item,
    title: item.movie.title,
    voteAverage: item.movie.voteAverage,
    releaseDate: item.movie.releaseDate,
  })),
)

const sortedItems = computed(() => sortItems(sortableItems.value))
const hasItems = computed(() => watchlistStore.total > 0)

const addedAtFormatter = new Intl.DateTimeFormat('zh-CN', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

function formatAddedAt(value: string) {
  try {
    return addedAtFormatter.format(new Date(value))
  } catch {
    return value
  }
}

function handleClear() {
  if (!hasItems.value) return
  Modal.confirm({
    title: '清空待看清单？',
    content: '此操作会移除所有已保存的影片且无法撤销，确认继续？',
    onOk: () => watchlistStore.clearAll(),
  })
}
</script>

<template>
  <section class="watchlist-page">
    <header class="watchlist-page__header">
      <div>
        <h1>待看清单</h1>
        <p class="watchlist-page__hint">
          已收藏的影片会保存在本地，可离线访问。
        </p>
      </div>
      <div class="watchlist-page__actions">
        <span>共 {{ watchlistStore.total }} 部</span>
        <Button type="text" :disabled="!hasItems" @click="handleClear">清空全部</Button>
      </div>
    </header>

    <WatchLottery class="watchlist-page__lottery" :items="watchlistStore.items" />

    <SortingControls
      class="watchlist-page__controls"
      target="watchlist"
      :fields="watchlistSortingFields"
      :disabled="!hasItems"
    />

    <p v-if="!hasItems" class="watchlist-page__empty">
      还没有加入任何影片。可在搜索或详情页使用「加入待看」按钮。
    </p>

    <ul v-else class="watchlist-list">
      <li v-for="item in sortedItems" :key="item.movie.id" class="watchlist-card">
        <div class="watchlist-card__poster">
          <img
            v-if="item.movie.posterPath"
            :src="`https://image.tmdb.org/t/p/w185${item.movie.posterPath}`"
            :alt="`${item.movie.title} 海报`"
          >
          <div v-else class="watchlist-card__placeholder" aria-hidden="true">No Poster</div>
        </div>
        <div class="watchlist-card__body">
          <div class="watchlist-card__title">
            <RouterLink :to="{ name: 'movie-detail', params: { id: item.movie.id } }">
              {{ item.movie.title }}
            </RouterLink>
            <WatchlistToggle
              :movie="item.movie"
              source="watchlist"
              size="small"
            />
          </div>
          <p class="watchlist-card__meta">
            <span>{{ item.movie.releaseDate ? item.movie.releaseDate.slice(0, 4) : '未知年份' }}</span>
            <span>评分 {{ item.movie.voteAverage }}</span>
            <span>加入于 {{ formatAddedAt(item.addedAt) }}</span>
          </p>
          <p class="watchlist-card__overview">
            {{ item.movie.overviewSnippet }}
          </p>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped lang="less">
@import '@/styles/tokens.less';

.watchlist-page {
  padding: 2rem 0 3rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.watchlist-page__header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.watchlist-page__hint {
  color: var(--color-text-muted);
  margin: 0.25rem 0 0;
}

.watchlist-page__lottery {
  margin-bottom: 0.5rem;
}

.watchlist-page__actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: var(--color-text-muted);
}

.watchlist-page__controls {
  margin-bottom: 0.5rem;
}

.watchlist-page__empty {
  color: var(--color-text-muted);
  border: 1px dashed var(--color-border);
  border-radius: 8px;
  padding: 1.5rem;
  text-align: center;
}

.watchlist-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.watchlist-card {
  display: flex;
  gap: 1rem;
  padding: 1rem;
  border-radius: 12px;
  background: var(--color-panel);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.06);
}

.watchlist-card__poster {
  width: 130px;
  flex-shrink: 0;

  img {
    width: 100%;
    border-radius: 10px;
    display: block;
  }
}

.watchlist-card__placeholder {
  width: 100%;
  height: 190px;
  border-radius: 10px;
  background: var(--color-panel-muted);
  display: grid;
  place-items: center;
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

.watchlist-card__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.watchlist-card__title {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  align-items: center;

  a {
    font-size: 1.25rem;
    font-weight: 600;
    color: inherit;
    text-decoration: none;

    &:hover {
      color: var(--color-primary);
    }
  }
}

.watchlist-card__meta {
  margin: 0;
  display: flex;
  gap: 1rem;
  color: var(--color-text-muted);
  flex-wrap: wrap;
}

.watchlist-card__overview {
  margin: 0;
  color: var(--color-text);
  line-height: 1.5;
}

@media (max-width: 640px) {
  .watchlist-card {
    flex-direction: column;
  }

  .watchlist-card__poster {
    width: 100%;

    img,
    .watchlist-card__placeholder {
      width: 100%;
      height: auto;
    }
  }

  .watchlist-card__title {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
