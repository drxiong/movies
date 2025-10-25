import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosError,
  type AxiosResponse,
} from 'axios'
import { useNetworkStatus } from '@/composables/useNetworkStatus'

const API_BASE_URL = import.meta.env.VITE_APP_BASE_URL ?? 'https://api.themoviedb.org/3'
const API_TOKEN = import.meta.env.VITE_TMDB_API_KEY ?? 'DUMMY_TMDB_TOKEN'

export type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete'

type QueryValue = string | number | boolean | null | undefined
type QueryParams = Record<string, QueryValue | QueryValue[]>

export interface RequestOptions<T = unknown> {
  params?: QueryParams
  data?: T
  cacheTtlMs?: number
  signal?: AbortSignal
  headers?: Record<string, string>
}

export interface HttpError extends Error {
  code: number
  status?: number
  retryAfter?: number
  details?: unknown
}

const cache = new Map<string, { expiresAt: number; payload: unknown }>()

const http: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json;charset=utf-8',
  },
})

http.interceptors.request.use(config => {
  config.headers = config.headers ?? {}
  config.headers.Authorization = `Bearer ${API_TOKEN}`
  return config
})

const networkStatus = useNetworkStatus()

function buildCacheKey(url: string, options?: RequestOptions) {
  return `${url}:${JSON.stringify(options?.params ?? {})}`
}

export async function httpRequest<TResponse = unknown, TBody = unknown>(
  method: HttpMethod,
  url: string,
  options?: RequestOptions<TBody>,
): Promise<TResponse> {
  const cacheKey = method === 'get' ? buildCacheKey(url, options) : undefined

  if (cacheKey && cache.has(cacheKey)) {
    const entry = cache.get(cacheKey)!
    if (Date.now() < entry.expiresAt) {
      return entry.payload as TResponse
    }
    cache.delete(cacheKey)
  }

  try {
    const response: AxiosResponse<TResponse> = await http.request<TResponse, AxiosResponse<TResponse>>({
      method,
      url,
      params: options?.params,
      data: options?.data,
      signal: options?.signal,
      headers: options?.headers,
    } as AxiosRequestConfig)

    if (cacheKey && options?.cacheTtlMs) {
      cache.set(cacheKey, {
        expiresAt: Date.now() + options.cacheTtlMs,
        payload: response.data,
      })
    }

    if (networkStatus.isRateLimited.value) {
      networkStatus.clearRateLimit()
    }

    return response.data
  } catch (error) {
    const axiosErr = error as AxiosError<unknown>
    const status = axiosErr.response?.status ?? 0
    const headers = axiosErr.response?.headers as Record<string, string | undefined> | undefined
    const retryAfterHeader = headers?.['retry-after']
    const retryAfter = retryAfterHeader ? Number(retryAfterHeader) : undefined

    const details: unknown = axiosErr.response?.data

    const err: HttpError = {
      name: 'HttpError',
      message: axiosErr.message,
      code: status,
      status,
      retryAfter,
      details,
    }

    if (status === 429) {
      networkStatus.setRateLimited(retryAfter)
    }

    throw err
  }
}

export function clearHttpCache() {
  cache.clear()
}
