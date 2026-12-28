import axios, { isAxiosError } from 'axios'
import type { AxiosError, InternalAxiosRequestConfig } from 'axios'
import type { AuthResponse } from '../types'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://192.168.54.183:8080',
})

const AUTH_STORAGE_KEY = 'qb.auth'

export const tokens = {
  get: (): AuthResponse | null => {
    try {
      return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) ?? 'null')
    } catch {
      return null
    }
  },

  set: (auth: AuthResponse | null) => {
    if (auth) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth))
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY)
    }
  },
}

api.interceptors.request.use((config) => {
  const accessToken = tokens.get()?.accessToken

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }

  return config
})

// Share one in-flight refresh request between concurrent 401 responses.
let refreshing: Promise<AuthResponse> | null = null

api.interceptors.response.use(undefined, async (error: AxiosError) => {
  const originalRequest = error.config as
    | (InternalAxiosRequestConfig & { _retry?: boolean })
    | undefined
  const currentAuth = tokens.get()
  const canRefresh =
    error.response?.status === 401 &&
    originalRequest &&
    !originalRequest._retry &&
    currentAuth &&
    !originalRequest.url?.includes('/api/auth/')

  if (canRefresh && originalRequest && currentAuth) {
    originalRequest._retry = true

    try {
      refreshing ??= axios
        .post<AuthResponse>(
          `${api.defaults.baseURL}/api/auth/refresh-token`,
          { refreshToken: currentAuth.refreshToken },
        )
        .then((response) => response.data)
        .finally(() => {
          refreshing = null
        })

      const nextAuth = await refreshing
      tokens.set(nextAuth)
      return api(originalRequest)
    } catch {
      tokens.set(null)
      window.location.href = '/login'
    }
  }

  return Promise.reject(error)
})

export const errorMessage = (error: unknown): string => {
  if (isAxiosError(error)) {
    if (!error.response) {
      return 'Cannot reach the server. Please try again.'
    }

    const data = error.response.data as
      | { message?: unknown; detail?: unknown }
      | string
      | undefined

    // Backend sends {message} from some endpoints and Spring ProblemDetail {detail} from others.
    const backend = typeof data === 'string' ? data : (data?.message ?? data?.detail)
    if (typeof backend === 'string' && backend.trim()) {
      return backend
    }
  } else if (error instanceof Error) {
    return error.message
  }

  return 'Something went wrong. Please try again.'
}
