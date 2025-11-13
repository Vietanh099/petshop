/**
 * API Client with automatic token refresh on 401 errors
 *
 * This utility wraps fetch to automatically retry requests
 * when access token expires (401 error)
 */

let isRefreshing = false
let refreshPromise: Promise<boolean> | null = null

/**
 * Refresh the access token
 */
async function refreshAccessToken(): Promise<boolean> {
  // If already refreshing, wait for it to complete
  if (isRefreshing && refreshPromise) {
    return refreshPromise
  }

  isRefreshing = true
  refreshPromise = (async () => {
    try {
      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        credentials: 'include',
      })

      if (response.ok) {
        const data = await response.json()
        return data.success === true
      }
      return false
    } catch (error) {
      console.error('Token refresh failed:', error)
      return false
    } finally {
      isRefreshing = false
      refreshPromise = null
    }
  })()

  return refreshPromise
}

/**
 * Enhanced fetch with automatic token refresh
 *
 * @param input - Request URL
 * @param init - Request options
 * @returns Response
 *
 * @example
 * ```typescript
 * const response = await apiFetch('/api/products', {
 *   method: 'GET',
 *   credentials: 'include'
 * })
 * const data = await response.json()
 * ```
 */
export async function apiFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  // Make initial request
  let response = await fetch(input, {
    ...init,
    credentials: 'include', // Always include cookies
  })

  // If we get 401, try to refresh token and retry once
  if (response.status === 401) {
    const refreshSuccess = await refreshAccessToken()

    if (refreshSuccess) {
      // Retry the original request with new token
      response = await fetch(input, {
        ...init,
        credentials: 'include',
      })
    } else {
      // Refresh failed, redirect to login
      if (typeof window !== 'undefined') {
        window.location.href = '/auth/login'
      }
    }
  }

  return response
}

/**
 * Enhanced fetch that returns JSON data with automatic token refresh
 *
 * @param input - Request URL
 * @param init - Request options
 * @returns Parsed JSON response
 *
 * @example
 * ```typescript
 * const data = await apiFetchJson('/api/products')
 * ```
 */
export async function apiFetchJson<T = any>(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<T> {
  const response = await apiFetch(input, init)

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }))
    throw new Error(error.message || `HTTP ${response.status}: ${response.statusText}`)
  }

  return response.json()
}
