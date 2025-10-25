<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Message } from 'view-ui-plus'
import MovieHero from '@/components/detail/MovieHero.vue'
import CastList from '@/components/detail/CastList.vue'
import TrailerList from '@/components/detail/TrailerList.vue'
import { useMovieDetailStore } from '@/store/movieDetailStore'
import { useNetworkStatus } from '@/composables/useNetworkStatus'

const props = defineProps<{
  id?: number
}>()

const router = useRouter()
const detailStore = useMovieDetailStore()
const { isOnline, isRateLimited, retryAfterSeconds } = useNetworkStatus()

const movie = computed(() => detailStore.movie)
const status = computed(() => detailStore.status)
const errorMessage = computed(() => detailStore.errorMessage || '详情加载失败，请稍后再试')
const isLoading = computed(() => status.value === 'loading')

watch(
  () => props.id,
  id => {
    if (typeof id === 'number' && Number.isFinite(id)) {
      detailStore.loadMovie(id)
    } else {
      detailStore.reset()
    }
  },
  { immediate: true },
)

watch(status, value => {
  if (value === 'error') {
    Message.error({
      content: errorMessage.value,
      duration: 4,
    })
  }
})

watch(movie, value => {
  if (!value) return
  if (typeof document !== 'undefined') {
    document.title = `${value.title} · TMDB 电影浏览`
    updateMetaDescription(value.overview ?? value.overviewSnippet)
  }
})

onBeforeUnmount(() => {
  detailStore.reset()
})

function updateMetaDescription(content?: string) {
  if (typeof document === 'undefined') return
  const description = content ? content.slice(0, 160) : '查看 TMDB 电影详情'
  let tag = document.querySelector('meta[name="description"]')
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute('name', 'description')
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', description)
}

function handleRetry() {
  detailStore.retry()
}

function goBack() {
  router.push('/search')
}
</script>

<template>
  <section class="detail-page">
    <div class="detail-page__actions">
      <Button type="text" class="detail-page__back" @click="goBack">
        ← 返回搜索
      </Button>
      <Tag v-if="isRateLimited" color="warning">
        TMDB 速率受限 {{ retryAfterSeconds ? `· ${retryAfterSeconds}s` : '' }}
      </Tag>
    </div>

    <Alert v-if="!isOnline" type="warning" show-icon class="detail-page__alert">
      当前处于离线状态，无法加载最新的电影详情。
    </Alert>

    <div v-if="status === 'loading' && !movie" class="detail-page__loading">
      <Spin size="large" />
      <p>正在获取电影详情…</p>
    </div>

    <Alert
      v-else-if="status === 'error' && !movie"
      type="error"
      show-icon
      class="detail-page__alert"
    >
      <div class="detail-page__alert-body">
        <span>{{ errorMessage }}</span>
        <div class="detail-page__alert-actions">
          <Button type="primary" @click="handleRetry" :disabled="!isOnline">重试</Button>
          <Button type="text" @click="goBack">返回搜索</Button>
        </div>
      </div>
    </Alert>

    <template v-else-if="movie">
      <MovieHero :movie="movie" :loading="isLoading" />
      <CastList :cast="movie.cast" :loading="isLoading" />
      <TrailerList :trailers="movie.trailers" :loading="isLoading" />
    </template>
  </section>
</template>

<style scoped lang="less">
@import '@/styles/tokens.less';

.detail-page {
  padding: 1.5rem 0 3rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.detail-page__actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.detail-page__back {
  font-size: 0.95rem;
}

.detail-page__alert {
  margin-top: 0.5rem;
}

.detail-page__loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 2rem 0;
  color: var(--color-text-muted);
}

.detail-page__alert-body {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.detail-page__alert-actions {
  display: flex;
  gap: 0.5rem;
}
</style>
