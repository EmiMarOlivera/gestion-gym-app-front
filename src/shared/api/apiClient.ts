import { getAccessToken } from '../../features/auth/tokens'

export class ApiError extends Error {
  readonly status: number

  constructor(status: number) {
    super(`API request failed with status ${status}`)
    this.name = 'ApiError'
    this.status = status
  }
}

function buildUrl(path: string): string {
  const baseUrl = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, '')
  if (!baseUrl) {
    throw new Error('VITE_API_BASE_URL is not configured')
  }
  return `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`
}

// Fetch wrapper that attaches the MSAL access token as a Bearer token.
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getAccessToken()

  const headers = new Headers(init.headers)
  headers.set('Authorization', `Bearer ${token}`)
  headers.set('Accept', 'application/json')

  const response = await fetch(buildUrl(path), { ...init, headers })
  if (!response.ok) {
    throw new ApiError(response.status)
  }
  return (await response.json()) as T
}
