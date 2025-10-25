<script setup lang="ts">
import { computed } from 'vue'
import WatchlistToggle from '@/components/watchlist/WatchlistToggle.vue'
import type { MovieDetail } from '@/types/movies'

const props = defineProps<{
  movie: MovieDetail | null
  loading?: boolean
}>()

const releaseYear = computed(() => props.movie?.releaseDate?.slice(0, 4) ?? '未知年份')

const runtimeLabel = computed(() => {
  const runtime = props.movie?.runtime
  if (!runtime) return '片长未知'
  const hours = Math.floor(runtime / 60)
  const minutes = runtime % 60
  if (hours === 0) return `${minutes} 分钟`
  return `${hours} 小时 ${minutes ? `${minutes} 分` : ''}`.trim()
})

const genreLabel = computed(() => {
  if (!props.movie?.genres?.length) {
    return '类型：待定'
  }
  return props.movie.genres.join(' / ')
})

const languagesLabel = computed(() => props.movie?.spokenLanguages?.join('、') ?? '')
const crewHighlights = computed(() => props.movie?.crewHighlights ?? [])
const ratingLabel = computed(() => (props.movie ? props.movie.voteAverage.toFixed(1) : '--'))
const posterUrl = computed(() =>
  props.movie?.posterPath ? `https://image.tmdb.org/t/p/w500${props.movie.posterPath}` : '',
)
const backdropStyle = computed(() => {
  if (!props.movie?.backdropPath) return {}
  return {
    backgroundImage: `linear-gradient(120deg, rgba(10,10,10,0.8), rgba(10,10,10,0.4)), url(https://image.tmdb.org/t/p/original${props.movie.backdropPath})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  }
})
</script>

<template>
  <section class="movie-hero" :class="{ 'movie-hero--loading': loading }" :style="backdropStyle">
    <div class="movie-hero__poster">
      <img
        v-if="posterUrl"
        :src="posterUrl"
        :alt="`${movie?.title} 海报`"
        loading="lazy"
      >
      <div v-else class="movie-hero__poster--placeholder" aria-hidden="true">暂无海报</div>
    </div>

    <div class="movie-hero__content">
      <p v-if="movie?.tagline" class="movie-hero__tagline">“{{ movie.tagline }}”</p>
      <h1 class="movie-hero__title">
        {{ movie?.title || '加载中…' }}
        <small v-if="movie?.originalTitle && movie.originalTitle !== movie.title">
          {{ movie.originalTitle }}
        </small>
      </h1>

      <div class="movie-hero__meta">
        <span>{{ releaseYear }}</span>
        <span>{{ runtimeLabel }}</span>
        <span>{{ genreLabel }}</span>
      </div>

      <p v-if="languagesLabel" class="movie-hero__languages">
        语言：{{ languagesLabel }}
      </p>

      <div class="movie-hero__actions">
        <div class="movie-hero__rating" aria-label="TMDB 平均评分">
          <span class="movie-hero__score">{{ ratingLabel }}</span>
          <span>TMDB 评分</span>
        </div>
        <WatchlistToggle
          v-if="movie"
          :movie="movie"
          source="detail"
          size="default"
          class="movie-hero__watchlist"
        />
      </div>

      <p class="movie-hero__overview">
        {{ movie?.overview || movie?.overviewSnippet || '暂无剧情简介' }}
      </p>

      <ul v-if="crewHighlights.length" class="movie-hero__crew" aria-label="核心主创">
        <li v-for="member in crewHighlights" :key="member.id">
          <strong>{{ member.name }}</strong>
          <small>{{ member.job }}</small>
        </li>
      </ul>

      <div class="movie-hero__links">
        <a v-if="movie?.homepage" :href="movie.homepage" target="_blank" rel="noreferrer">
          官方网站
        </a>
        <a
          :href="`https://www.themoviedb.org/movie/${movie?.id}`"
          target="_blank"
          rel="noreferrer"
        >
          在 TMDB 查看
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped lang="less">
@import '@/styles/tokens.less';

.movie-hero {
  position: relative;
  display: grid;
  grid-template-columns: minmax(200px, 260px) 1fr;
  gap: 1.5rem;
  border-radius: 16px;
  padding: 2rem;
  color: #fff;
  background: linear-gradient(135deg, #101010, #1f1f1f);
  overflow: hidden;
}

.movie-hero::before {
  content: '';
  position: absolute;
  inset: 0;
  backdrop-filter: blur(2px);
  opacity: 0.15;
  background: rgba(0, 0, 0, 0.4);
}

.movie-hero > * {
  position: relative;
  z-index: 1;
}

.movie-hero__poster img,
.movie-hero__poster--placeholder {
  width: 100%;
  border-radius: 12px;
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.35);
  min-height: 360px;
  object-fit: cover;
  background: rgba(255, 255, 255, 0.05);
}

.movie-hero__poster--placeholder {
  display: grid;
  place-items: center;
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.95rem;
}

.movie-hero__content {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.movie-hero__tagline {
  font-style: italic;
  opacity: 0.85;
  margin: 0;
}

.movie-hero__title {
  margin: 0;
  font-size: 2rem;
  line-height: 1.2;

  small {
    display: block;
    font-size: 1rem;
    opacity: 0.7;
  }
}

.movie-hero__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  font-size: 0.95rem;
  opacity: 0.9;
}

.movie-hero__languages {
  margin: 0;
  font-size: 0.9rem;
  opacity: 0.85;
}

.movie-hero__rating {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.1);
  padding: 0.4rem 0.8rem;
  border-radius: 999px;
  width: fit-content;
}

.movie-hero__actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
  align-items: center;
}

.movie-hero__watchlist {
  :deep(.ivu-btn) {
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: #fff;
  }
}

.movie-hero__score {
  font-size: 1.4rem;
}

.movie-hero__overview {
  margin: 0;
  line-height: 1.6;
}

.movie-hero__crew {
  list-style: none;
  padding: 0;
  margin: 0.5rem 0 0;
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;

  li {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    background: rgba(255, 255, 255, 0.08);
    padding: 0.5rem 0.75rem;
    border-radius: 10px;
  }

  small {
    font-size: 0.8rem;
    opacity: 0.8;
  }
}

.movie-hero__links {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;

  a {
    color: #fff;
    border: 1px solid rgba(255, 255, 255, 0.3);
    padding: 0.35rem 0.9rem;
    border-radius: 999px;
    transition: 0.2s ease;

    &:hover {
      border-color: #fff;
    }
  }
}

.movie-hero--loading {
  opacity: 0.85;
}

@media (max-width: 900px) {
  .movie-hero {
    grid-template-columns: 1fr;
  }

  .movie-hero__poster img,
  .movie-hero__poster--placeholder {
    min-height: 300px;
  }
}
</style>
