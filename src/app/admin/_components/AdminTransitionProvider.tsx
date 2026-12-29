'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { usePathname } from 'next/navigation'
import SzLoaderOverlay from '@/components/shared/SzLoaderOverlay'

interface AdminTransitionContextValue {
  startTransition: (href: string) => void
}

const AdminTransitionContext = createContext<AdminTransitionContextValue>({
  startTransition: () => {},
})

const TRANSITION_EXIT_MS = 750
const TRANSITION_DONE_MS = 1050

export function useAdminTransition() {
  return useContext(AdminTransitionContext)
}

export default function AdminTransitionProvider({
  children,
}: {
  children: ReactNode
}) {
  const pathname = usePathname()
  const [phase, setPhase] = useState<'idle' | 'active' | 'exiting'>('idle')
  const [transitionId, setTransitionId] = useState(0)

  const exitTimerRef = useRef<number | null>(null)
  const doneTimerRef = useRef<number | null>(null)

  const clearTimers = useCallback(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current)
      exitTimerRef.current = null
    }
    if (doneTimerRef.current !== null) {
      window.clearTimeout(doneTimerRef.current)
      doneTimerRef.current = null
    }
  }, [])

  useEffect(() => {
    return () => {
      clearTimers()
    }
  }, [clearTimers])

  const startTransition = useCallback(
    (href: string) => {
      if (!href || href === pathname) return

      if (
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        return
      }

      clearTimers()
      setTransitionId((prev) => prev + 1)
      setPhase('active')

      exitTimerRef.current = window.setTimeout(() => {
        setPhase('exiting')
        exitTimerRef.current = null
      }, TRANSITION_EXIT_MS)

      doneTimerRef.current = window.setTimeout(() => {
        setPhase('idle')
        doneTimerRef.current = null
      }, TRANSITION_DONE_MS)
    },
    [clearTimers, pathname]
  )

  return (
    <AdminTransitionContext.Provider value={{ startTransition }}>
      {phase !== 'idle' && (
        <SzLoaderOverlay
          key={transitionId}
          isExiting={phase === 'exiting'}
          forceDark
          subtitle="Admin Console"
        />
      )}
      {children}
    </AdminTransitionContext.Provider>
  )
}
