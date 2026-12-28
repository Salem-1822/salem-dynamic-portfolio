'use client'

import { useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import {
  MotionConfig,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/components/public/ThemeProvider'

interface SecureAccessShellProps {
  children: ReactNode
}

export default function SecureAccessShell({ children }: SecureAccessShellProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const prefersReducedMotion = useReducedMotion()
  const { theme, toggleTheme } = useTheme()

  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const rawRotate = useMotionValue(0)

  const magneticX = useSpring(rawX, { stiffness: 75, damping: 20, mass: 0.8 })
  const magneticY = useSpring(rawY, { stiffness: 75, damping: 20, mass: 0.8 })
  const magneticRotate = useSpring(rawRotate, {
    stiffness: 70,
    damping: 22,
    mass: 0.9,
  })

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType === 'touch') return
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0 || rect.height === 0) return

    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2

    rawX.set(Math.max(-1, Math.min(1, nx)) * 12)
    rawY.set(Math.max(-1, Math.min(1, ny)) * 10)
    rawRotate.set(Math.max(-1, Math.min(1, nx)) * 1.2)
  }

  const handlePointerLeave = () => {
    rawX.set(0)
    rawY.set(0)
    rawRotate.set(0)
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative min-h-screen overflow-hidden flex items-center justify-center bg-[#F8FAFC] dark:bg-[#090D16] text-slate-900 dark:text-slate-100 px-4 py-12 selection:bg-blue-600 selection:text-white transition-colors duration-300"
      >
        {/* Persistent subtle engineering dot-grid canvas */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 z-0 bg-engineering-grid"
        />

        {/* Ambient radial mesh glows + magnetic "SZ" architectural lettering */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 z-0 overflow-hidden"
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_76%_24%,rgba(59,130,246,0.10),rgba(99,102,241,0.06)_42%,rgba(6,182,212,0.03)_62%,transparent_76%)] dark:bg-[radial-gradient(ellipse_65%_55%_at_76%_24%,rgba(59,130,246,0.16),rgba(99,102,241,0.10)_42%,transparent_76%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_48%_44%_at_22%_76%,rgba(59,130,246,0.06),transparent_70%)] dark:bg-[radial-gradient(ellipse_48%_44%_at_22%_76%,rgba(59,130,246,0.09),transparent_70%)]" />

          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { x: magneticX, y: magneticY, rotate: magneticRotate }
            }
            className="absolute inset-0 flex items-center justify-center px-2"
          >
            <div className="animate-about-sz-float w-full flex items-center justify-center">
              <svg
                viewBox="0 0 720 340"
                className="w-[88%] sm:w-[76%] max-w-[880px] h-auto dark:drop-shadow-[0_0_28px_rgba(59,130,246,0.14)]"
                fill="none"
              >
                <defs>
                  {/* Light Mode: clear slate / royal blue / indigo directional tint & stroke */}
                  <linearGradient
                    id="secureSzFillLight"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#334155" stopOpacity="0.065" />
                    <stop offset="50%" stopColor="#2563eb" stopOpacity="0.055" />
                    <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.04" />
                  </linearGradient>
                  <linearGradient
                    id="secureSzStrokeLight"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="#475569" stopOpacity="0.22" />
                    <stop offset="50%" stopColor="#2563eb" stopOpacity="0.20" />
                    <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.18" />
                  </linearGradient>

                  {/* Midnight Slate Dark Mode: balanced electric-blue / indigo / cyan */}
                  <linearGradient
                    id="secureSzFillDark"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.055" />
                    <stop offset="50%" stopColor="#818cf8" stopOpacity="0.045" />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.035" />
                  </linearGradient>
                  <linearGradient
                    id="secureSzStrokeDark"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.20" />
                    <stop offset="50%" stopColor="#818cf8" stopOpacity="0.17" />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.15" />
                  </linearGradient>
                </defs>

                {/* Light Mode lettering */}
                <text
                  x="50%"
                  y="52%"
                  dominantBaseline="central"
                  textAnchor="middle"
                  fontSize="290"
                  fontWeight="800"
                  letterSpacing="-10"
                  fill="url(#secureSzFillLight)"
                  stroke="url(#secureSzStrokeLight)"
                  strokeWidth="1.75"
                  className="font-sans dark:hidden"
                >
                  SZ
                </text>

                {/* Midnight Slate Dark Mode lettering */}
                <text
                  x="50%"
                  y="52%"
                  dominantBaseline="central"
                  textAnchor="middle"
                  fontSize="290"
                  fontWeight="800"
                  letterSpacing="-10"
                  fill="url(#secureSzFillDark)"
                  stroke="url(#secureSzStrokeDark)"
                  strokeWidth="1.75"
                  className="font-sans hidden dark:inline"
                >
                  SZ
                </text>
              </svg>
            </div>
          </motion.div>
        </div>

        {/* Minimal Theme Toggle matching public Navbar */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-pressed={theme === 'dark'}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="group/theme fixed top-4 right-4 sm:top-6 sm:right-6 z-20 w-9 h-9 rounded-lg border bg-white/80 hover:bg-slate-100 text-slate-700 border-slate-200/90 dark:bg-slate-800/80 dark:hover:bg-slate-800 dark:text-amber-300 dark:border-slate-700/80 backdrop-blur-md shadow-xs flex items-center justify-center transition-colors cursor-pointer"
        >
          <span className="relative w-4 h-4 block">
            <Sun className="absolute inset-0 w-4 h-4 transition-all duration-300 rotate-90 scale-0 opacity-0 dark:rotate-0 dark:scale-100 dark:opacity-100 group-hover/theme:dark:rotate-12" />
            <Moon className="absolute inset-0 w-4 h-4 transition-all duration-300 rotate-0 scale-100 opacity-100 dark:-rotate-90 dark:scale-0 dark:opacity-0 group-hover/theme:-rotate-12" />
          </span>
        </button>

        {/* Login Card Layer */}
        <main className="relative z-10 w-full flex items-center justify-center">
          {children}
        </main>
      </div>
    </MotionConfig>
  )
}
