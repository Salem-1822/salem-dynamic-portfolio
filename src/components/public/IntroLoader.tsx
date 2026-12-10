'use client'

import { useEffect, useState, type ReactNode } from 'react'

interface IntroLoaderProps {
  children: ReactNode
}

export default function IntroLoader({ children }: IntroLoaderProps) {
  const [isExiting, setIsExiting] = useState(false)
  const [isRevealed, setIsRevealed] = useState(false)
  const [isDone, setIsDone] = useState(false)

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    const alreadySeen = sessionStorage.getItem('sz-intro-seen') === '1'
    const hasHashTarget = Boolean(window.location.hash)

    if (prefersReducedMotion || alreadySeen || hasHashTarget) {
      setIsExiting(true)
      setIsRevealed(true)
      setIsDone(true)
      return
    }

    const exitTimer = window.setTimeout(() => {
      setIsExiting(true)
      setIsRevealed(true)
      sessionStorage.setItem('sz-intro-seen', '1')
    }, 1600)

    const doneTimer = window.setTimeout(() => {
      setIsDone(true)
    }, 2100)

    return () => {
      window.clearTimeout(exitTimer)
      window.clearTimeout(doneTimer)
    }
  }, [])

  return (
    <>
      {!isDone && (
        <div
          aria-hidden="true"
          className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#F8FAFC] dark:bg-[#090D16] px-6 select-none transition-all duration-500 ease-out ${isExiting
              ? 'opacity-0 scale-95 pointer-events-none'
              : 'opacity-100 scale-100'
            }`}
        >
          {/* Subtle architectural dot-grid & ambient radial bloom matching Light & Dark canvas */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] dark:bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:24px_24px] opacity-40 dark:opacity-50" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_50%_45%,rgba(37,99,235,0.10),rgba(99,102,241,0.06),transparent_70%)] dark:bg-[radial-gradient(ellipse_55%_45%_at_50%_45%,rgba(59,130,246,0.16),rgba(99,102,241,0.10),transparent_70%)]" />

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

      <div
        inert={!isRevealed ? true : undefined}
        className={
          isRevealed
            ? 'opacity-100 transition-opacity duration-500 ease-out'
            : 'opacity-0 pointer-events-none h-screen overflow-hidden'
        }
      >
        {children}
      </div>
    </>
  )
}