'use client'

import { useEffect, useState, type ReactNode } from 'react'
import SzLoaderOverlay from '@/components/shared/SzLoaderOverlay'

interface IntroLoaderProps {
  children: ReactNode
}

const INTRO_SESSION_KEY = 'sz-intro-seen'
const INTRO_EXIT_MS = 750
const INTRO_DONE_MS = 1050

export default function IntroLoader({ children }: IntroLoaderProps) {
  const [phase, setPhase] = useState<'intro' | 'exiting' | 'done'>('intro')

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    let alreadySeen = false
    try {
      alreadySeen = window.sessionStorage.getItem(INTRO_SESSION_KEY) === '1'
    } catch {
      alreadySeen = false
    }

    const hasHashTarget = Boolean(window.location.hash)

    if (prefersReducedMotion || alreadySeen || hasHashTarget) {
      const rafId = window.requestAnimationFrame(() => {
        setPhase('done')
      })
      return () => window.cancelAnimationFrame(rafId)
    }

    const exitTimer = window.setTimeout(() => {
      setPhase('exiting')
      try {
        window.sessionStorage.setItem(INTRO_SESSION_KEY, '1')
      } catch {
        // Ignore storage write errors in restricted browsing modes
      }
    }, INTRO_EXIT_MS)

    const doneTimer = window.setTimeout(() => {
      setPhase('done')
    }, INTRO_DONE_MS)

    return () => {
      window.clearTimeout(exitTimer)
      window.clearTimeout(doneTimer)
    }
  }, [])

  return (
    <>
      {phase !== 'done' && <SzLoaderOverlay isExiting={phase === 'exiting'} />}

      <div className="opacity-100">{children}</div>
    </>
  )
}
