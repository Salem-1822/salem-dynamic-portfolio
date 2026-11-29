'use client'

import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from 'react'

export type Theme = 'light' | 'dark'

const THEME_STORAGE_KEY = 'sz-theme'
const THEME_EVENT_NAME = 'sz-theme-change'

interface ThemeContextValue {
  theme: Theme
  setTheme: (nextTheme: Theme) => void
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

function subscribeToTheme(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY) {
      try {
        const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
        document.documentElement.classList.toggle('dark', stored !== 'light')
      } catch {
        // Ignore storage access errors
      }
      callback()
    }
  }

  window.addEventListener(THEME_EVENT_NAME, callback)
  window.addEventListener('storage', onStorage)

  return () => {
    window.removeEventListener(THEME_EVENT_NAME, callback)
    window.removeEventListener('storage', onStorage)
  }
}

function getThemeSnapshot(): Theme {
  if (typeof document !== 'undefined') {
    if (document.documentElement.classList.contains('dark')) {
      return 'dark'
    }
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
      return saved === 'light' ? 'light' : 'dark'
    } catch {
      return 'light'
    }
  }
  return 'dark'
}

function getServerThemeSnapshot(): Theme {
  return 'dark'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  )

  const setTheme = useCallback((nextTheme: Theme) => {
    if (typeof document === 'undefined') return
    document.documentElement.classList.toggle('dark', nextTheme === 'dark')
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme)
    } catch {
      // Ignore storage access errors
    }
    window.dispatchEvent(new Event(THEME_EVENT_NAME))
  }, [])

  const toggleTheme = useCallback(() => {
    const current = getThemeSnapshot()
    setTheme(current === 'dark' ? 'light' : 'dark')
  }, [setTheme])

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
