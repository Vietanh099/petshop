"use client"

import { createContext, useContext, useState, useEffect, useRef, type ReactNode } from "react"

interface User {
  id: string
  email: string
  fullName: string
  role: "admin" | "customer" | "staff"
  phone?: string
  avatar?: string
  isVerified?: boolean
  isActive?: boolean
  loyaltyPoints?: number
  lastLogin?: string
  createdAt?: string
  updatedAt?: string
}

interface RegisterData {
  email: string
  password: string
  fullName: string
  phone: string
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string; errorCode?: string; user?: User }>
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string; errorCode?: string }>
  logout: () => Promise<void>
  isLoading: boolean
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const refreshTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const isRefreshingRef = useRef(false)

  // Check authentication status on mount
  useEffect(() => {
    checkAuth()
  }, [])

  // Set up auto-refresh when user logs in
  useEffect(() => {
    if (user) {
      scheduleTokenRefresh()
    } else {
      // Clear refresh timeout when user logs out
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current)
        refreshTimeoutRef.current = null
      }
    }

    // Cleanup on unmount
    return () => {
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current)
      }
    }
  }, [user])

  // Schedule token refresh before it expires
  const scheduleTokenRefresh = () => {
    // Clear existing timeout
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current)
    }

    // Get access token expiration time from env (default 1 hour)
    // We'll refresh 2 minutes before expiration
    const expiresIn = parseInt(process.env.NEXT_PUBLIC_TOKEN_EXPIRES_MIN || '60', 10)
    const refreshBeforeMinutes = 2
    const refreshIn = (expiresIn - refreshBeforeMinutes) * 60 * 1000 // Convert to milliseconds

    refreshTimeoutRef.current = setTimeout(async () => {
      await refreshToken()
    }, refreshIn)
  }

  // Refresh access token using refresh token
  const refreshToken = async () => {
    // Prevent multiple simultaneous refresh attempts
    if (isRefreshingRef.current) {
      return
    }

    isRefreshingRef.current = true

    try {
      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        credentials: 'include',
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          console.log('Token refreshed successfully')
          // Schedule next refresh
          scheduleTokenRefresh()
        } else {
          console.error('Token refresh failed:', data.message)
          // If refresh fails, log out user
          setUser(null)
        }
      } else {
        console.error('Token refresh request failed')
        // If refresh fails, log out user
        setUser(null)
      }
    } catch (error) {
      console.error('Token refresh error:', error)
      // If refresh fails, log out user
      setUser(null)
    } finally {
      isRefreshingRef.current = false
    }
  }

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me', {
        credentials: 'include', // Include cookies
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success && data.data?.user) {
          setUser(data.data.user)
        }
      } else if (response.status === 401) {
        // Token might be expired, try to refresh
        await refreshToken()
        // Try checking auth again after refresh
        const retryResponse = await fetch('/api/auth/me', {
          credentials: 'include',
        })
        if (retryResponse.ok) {
          const retryData = await retryResponse.json()
          if (retryData.success && retryData.data?.user) {
            setUser(retryData.data.user)
          }
        }
      }
    } catch (error) {
      console.error('Auth check failed:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string; errorCode?: string; user?: User }> => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        // Set user from response
        if (data.data?.user) {
          setUser(data.data.user)
        }
        return { success: true, user: data.data?.user }
      } else {
        return {
          success: false,
          error: data.message || 'Đăng nhập thất bại',
          errorCode: data.error?.code || undefined,
        }
      }
    } catch (error) {
      console.error('Login error:', error)
      return {
        success: false,
        error: 'Lỗi kết nối. Vui lòng thử lại.',
      }
    }
  }

  const register = async (data: RegisterData): Promise<{ success: boolean; error?: string; errorCode?: string }> => {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (response.ok && result.success) {
        // Set user from response (auto-login after registration)
        if (result.data?.user) {
          setUser(result.data.user)
        }
        return { success: true }
      } else {
        return {
          success: false,
          error: result.message || 'Đăng ký thất bại',
          errorCode: result.error?.code || undefined,
        }
      }
    } catch (error) {
      console.error('Registration error:', error)
      return {
        success: false,
        error: 'Lỗi kết nối. Vui lòng thử lại.',
      }
    }
  }

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      })
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setUser(null)
    }
  }

  const refreshUser = async () => {
    await checkAuth()
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isLoading, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
