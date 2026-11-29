'use client'

import {
  useEffect,
  useRef,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from 'react'

interface Tilt3DCardProps {
  children: ReactNode
  maxTilt?: number
  perspective?: number
  scale?: number
  glare?: boolean
  glareMaxOpacity?: number
  className?: string
  style?: CSSProperties
}

function isTiltEnabled(): boolean {
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(pointer: coarse)').matches) return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return false
  }
  return true
}

export default function Tilt3DCard({
  children,
  maxTilt = 6,
  perspective = 1000,
  scale = 1,
  glare = true,
  glareMaxOpacity = 0.35,
  className = '',
  style,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null)
  const glareRef = useRef<HTMLDivElement | null>(null)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
      }
    }
  }, [])

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!isTiltEnabled()) return

    const card = cardRef.current
    if (!card) return

    const clientX = event.clientX
    const clientY = event.clientY

    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current)
    }

    rafRef.current = window.requestAnimationFrame(() => {
      const rect = card.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return

      const px = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1)
      const py = Math.min(Math.max((clientY - rect.top) / rect.height, 0), 1)

      const rotateX = ((0.5 - py) * 2 * maxTilt).toFixed(2)
      const rotateY = ((px - 0.5) * 2 * maxTilt).toFixed(2)

      card.style.transform = `perspective(${perspective}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(${scale}, ${scale}, ${scale})`

      const glareEl = glareRef.current
      if (glare && glareEl) {
        const glareX = (px * 100).toFixed(1)
        const glareY = (py * 100).toFixed(1)
        const isDark = document.documentElement.classList.contains('dark')
        const effectiveOpacity = isDark
          ? Math.min(glareMaxOpacity * 0.35, 0.14)
          : glareMaxOpacity
        const accentTint = isDark
          ? 'rgba(59, 130, 246, 0.10)'
          : 'rgba(37, 99, 235, 0.06)'
        glareEl.style.opacity = '1'
        glareEl.style.background = `radial-gradient(circle 280px at ${glareX}% ${glareY}%, rgba(255, 255, 255, ${effectiveOpacity}), ${accentTint} 45%, transparent 72%)`
      }
    })
  }

  const handleMouseLeave = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }

    const card = cardRef.current
    if (card) {
      card.style.transform = `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`
    }

    const glareEl = glareRef.current
    if (glareEl) {
      glareEl.style.opacity = '0'
    }
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`,
        transformStyle: 'preserve-3d',
        willChange: 'transform',
        ...style,
      }}
      className={`relative transition-transform duration-200 ease-out ${className}`}
    >
      {children}

      {glare && (
        <div
          ref={glareRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] opacity-0 transition-opacity duration-300 ease-out"
        />
      )}
    </div>
  )
}
