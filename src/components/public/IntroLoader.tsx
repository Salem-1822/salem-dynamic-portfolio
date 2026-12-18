'use client'

import { useEffect, useState, type ReactNode } from 'react'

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

  const isExiting = phase === 'exiting'

  return (
    <>
      {phase !== 'done' && (
        <div
          aria-hidden="true"
          className={`fixed inset-0 z-[9999] pointer-events-none flex flex-col items-center justify-center bg-[#F8FAFC]/82 dark:bg-[#090D16]/82 backdrop-blur-md px-6 select-none transition-all duration-300 ease-out ${
            isExiting ? 'opacity-0 scale-[0.98]' : 'opacity-100 scale-100'
          }`}
        >
          {/* Ambient radial glow matching Light & Midnight Slate palette */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_50%_45%,rgba(37,99,235,0.12),rgba(99,102,241,0.06),transparent_70%)] dark:bg-[radial-gradient(ellipse_55%_45%_at_50%_45%,rgba(59,130,246,0.18),rgba(99,102,241,0.10),transparent_70%)]" />

          <div className="relative flex flex-col items-center text-center">
            {/* Soft radial glow behind the SVG emblem */}
            <div className="pointer-events-none absolute -top-6 w-44 h-44 rounded-full bg-blue-500/12 dark:bg-blue-500/20 blur-2xl animate-sz-glow" />

            {/* Geometric Hexagon Frame + Hand-Drawn SVG "SZ" Monogram */}
            <div className="relative w-28 h-28 md:w-32 md:h-32 flex items-center justify-center">
              <svg
                viewBox="0 0 120 120"
                className="w-full h-full drop-shadow-sm"
                fill="none"
              >
                <defs>
                  <linearGradient
                    id="sz-hex-gradient"
                    x1="15"
                    y1="10"
                    x2="105"
                    y2="110"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#2563EB" />
                    <stop offset="100%" stopColor="#4F46E5" />
                  </linearGradient>
                </defs>

                {/* Faint geometric track */}
                <path
                  d="M60 10 L103.3 35 L103.3 85 L60 110 L16.7 85 L16.7 35 Z"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                  className="stroke-slate-200 dark:stroke-slate-800 fill-white/85 dark:fill-slate-900/90"
                />

                {/* Smoothly hand-drawn Hexagon perimeter */}
                <path
                  pathLength={100}
                  strokeDasharray="100"
                  strokeDashoffset="100"
                  d="M60 10 L103.3 35 L103.3 85 L60 110 L16.7 85 L16.7 35 Z"
                  stroke="url(#sz-hex-gradient)"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-sz-hex-draw"
                />

                {/* Hand-drawn bold "SZ" SVG monogram strokes */}
                <g className="animate-sz-monogram-group">
                  <path
                    pathLength={100}
                    strokeDasharray="100"
                    strokeDashoffset="100"
                    d="M55.5 48.5 C55.5 43.5, 35.5 43.5, 35.5 51.5 C35.5 59, 55.5 60.5, 55.5 68.5 C55.5 76.5, 35.5 76.5, 35.5 71.5"
                    strokeWidth="5.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="animate-sz-s-draw stroke-slate-900 dark:stroke-slate-100"
                  />
                  <path
                    pathLength={100}
                    strokeDasharray="100"
                    strokeDashoffset="100"
                    d="M64.5 44.5 L84.5 44.5 L64.5 75.5 L84.5 75.5"
                    strokeWidth="5.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="animate-sz-z-draw stroke-slate-900 dark:stroke-slate-100"
                  />
                </g>
              </svg>
            </div>

            {/* Kinetic clip-path writing lockup */}
            <div className="flex flex-col items-center">
              <p className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 mt-6 inline-block animate-sz-write-name">
                Salem Zaafrou
              </p>

              <div className="w-full max-w-[210px] sm:max-w-[260px] h-[3px] mt-3 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-400 animate-sz-underline" />

              <p className="text-lg sm:text-xl md:text-2xl font-semibold text-blue-600 dark:text-blue-400 mt-2 tracking-wide inline-block animate-sz-write-role">
                Full-Stack Developer
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="opacity-100">{children}</div>
    </>
  )
}
