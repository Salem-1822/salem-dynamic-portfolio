'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'

export type GithubGraphVariant = 'ocean' | 'violet' | 'github' | 'graphite'
export type GithubGraphAnimation = 'wave' | 'fade' | 'none'
export type GithubGraphAmbientEffect = 'twinkle' | 'none'

export interface ContributionDay {
  date: string
  count: number
  level: 0 | 1 | 2 | 3 | 4
}

export interface GithubGraphProps {
  account: string
  months?: number
  variant?: GithubGraphVariant
  animation?: GithubGraphAnimation
  ambientEffect?: GithubGraphAmbientEffect
  ambientIntensity?: number
  autoFit?: boolean
  showLegend?: boolean
  showAccount?: boolean
  cellSize?: number
  cellGap?: number
  cellRadius?: number
  className?: string
}

const VARIANTS: Record<
  GithubGraphVariant,
  {
    cells: [string, string, string, string, string]
    accentText: string
  }
> = {
  ocean: {
    cells: [
      'bg-slate-200/75 border-slate-300/40 dark:bg-[#161b22] dark:border-white/[0.06]',
      'bg-blue-200 border-blue-300/60 dark:bg-blue-950 dark:border-blue-800/60',
      'bg-blue-400 border-blue-500/40 dark:bg-blue-700 dark:border-blue-600/50',
      'bg-blue-500 border-blue-600/40 dark:bg-blue-500 dark:border-blue-400/50',
      'bg-blue-700 border-blue-800/40 dark:bg-blue-400 dark:border-blue-300/60',
    ],
    accentText: 'text-blue-600 dark:text-blue-400',
  },
  violet: {
    cells: [
      'bg-slate-200/75 border-slate-300/40 dark:bg-[#161b22] dark:border-white/[0.06]',
      'bg-violet-200 border-violet-300/60 dark:bg-violet-950 dark:border-violet-800/60',
      'bg-violet-400 border-violet-500/40 dark:bg-violet-700 dark:border-violet-600/50',
      'bg-violet-500 border-violet-600/40 dark:bg-violet-500 dark:border-violet-400/50',
      'bg-violet-700 border-violet-800/40 dark:bg-violet-400 dark:border-violet-300/60',
    ],
    accentText: 'text-violet-600 dark:text-violet-400',
  },
  github: {
    cells: [
      'bg-[#ebedf0] border-slate-300/40 dark:bg-[#161b22] dark:border-white/[0.06]',
      'bg-[#9be9a8] border-[#9be9a8]/80 dark:bg-[#0e4429] dark:border-[#0e4429]',
      'bg-[#40c463] border-[#40c463]/80 dark:bg-[#006d32] dark:border-[#006d32]',
      'bg-[#30a14e] border-[#30a14e]/80 dark:bg-[#26a641] dark:border-[#26a641]',
      'bg-[#216e39] border-[#216e39]/80 dark:bg-[#39d353] dark:border-[#39d353]',
    ],
    accentText: 'text-emerald-600 dark:text-emerald-400',
  },
  graphite: {
    cells: [
      'bg-slate-200/75 border-slate-300/40 dark:bg-[#161b22] dark:border-white/[0.06]',
      'bg-slate-300 border-slate-400/40 dark:bg-slate-800 dark:border-slate-700/60',
      'bg-slate-400 border-slate-500/40 dark:bg-slate-600 dark:border-slate-500/60',
      'bg-slate-600 border-slate-700/40 dark:bg-slate-400 dark:border-slate-300/60',
      'bg-slate-800 border-slate-900/40 dark:bg-slate-200 dark:border-white/70',
    ],
    accentText: 'text-slate-700 dark:text-slate-300',
  },
}

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

function parseUtcDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(Date.UTC(y || 1970, (m || 1) - 1, d || 1))
}

function formatTooltipDate(dateStr: string): string {
  const dt = parseUtcDate(dateStr)
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function groupIntoWeeks(days: ContributionDay[]): (ContributionDay | null)[][] {
  if (days.length === 0) return []
  const weeks: (ContributionDay | null)[][] = []
  let currentWeek: (ContributionDay | null)[] = Array(7).fill(null)

  days.forEach((day, idx) => {
    const dow = parseUtcDate(day.date).getUTCDay()
    if (idx > 0 && dow === 0) {
      weeks.push(currentWeek)
      currentWeek = Array(7).fill(null)
    }
    currentWeek[dow] = day
  })

  if (currentWeek.some(Boolean)) {
    weeks.push(currentWeek)
  }

  return weeks
}

function buildMonthLabels(weeks: (ContributionDay | null)[][]): Array<{
  weekIndex: number
  label: string
}> {
  const labels: Array<{ weekIndex: number; label: string }> = []
  let lastMonth = -1

  weeks.forEach((week, weekIndex) => {
    const firstValidDay = week.find(Boolean)
    if (!firstValidDay) return
    const month = parseUtcDate(firstValidDay.date).getUTCMonth()
    if (month !== lastMonth) {
      if (labels.length === 0 || weekIndex - labels[labels.length - 1].weekIndex >= 2) {
        labels.push({ weekIndex, label: MONTH_NAMES[month] })
      }
      lastMonth = month
    }
  })

  return labels
}

function deterministicHash(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

export function GithubGraph({
  account,
  months = 12,
  variant = 'ocean',
  animation = 'wave',
  ambientEffect = 'twinkle',
  ambientIntensity = 0.45,
  autoFit = true,
  showLegend = true,
  showAccount = true,
  cellSize = 12,
  cellGap = 3,
  cellRadius = 3,
  className,
}: GithubGraphProps) {
  const prefersReducedMotion = useReducedMotion()
  const scrollContainerRef = useRef<HTMLDivElement | null>(null)
  const [contributions, setContributions] = useState<ContributionDay[]>([])
  const [totalContributions, setTotalContributions] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [containerWidth, setContainerWidth] = useState<number>(0)
  const [hovered, setHovered] = useState<{
    day: ContributionDay
    x: number
    y: number
  } | null>(null)

  const clampedMonths = Math.max(1, Math.min(12, months))
  const clampedIntensity = Math.max(0, Math.min(1, ambientIntensity))
  const palette = VARIANTS[variant] ?? VARIANTS.ocean

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function load() {
      setLoading(true)
      setError(null)

      try {
        const res = await fetch(
          `/api/github-contributions?account=${encodeURIComponent(account)}`,
          { signal: controller.signal }
        )

        if (!res.ok) {
          throw new Error('Failed to load GitHub contributions.')
        }

        const data = (await res.json()) as {
          total?: { lastYear?: number }
          contributions?: ContributionDay[]
        }

        if (!active) return
        const allDays = Array.isArray(data.contributions) ? data.contributions : []
        const approxDays = Math.min(allDays.length, Math.round(clampedMonths * 30.5))
        const sliced = approxDays < allDays.length ? allDays.slice(-approxDays) : allDays

        setContributions(sliced)
        const periodTotal =
          clampedMonths === 12 && typeof data.total?.lastYear === 'number'
            ? data.total.lastYear
            : sliced.reduce((sum, d) => sum + d.count, 0)
        setTotalContributions(periodTotal)
      } catch (err) {
        if (!active || (err instanceof Error && err.name === 'AbortError')) return
        setError('Unable to load GitHub activity right now.')
      } finally {
        if (active) setLoading(false)
      }
    }

    load()

    return () => {
      active = false
      controller.abort()
    }
  }, [account, clampedMonths])

  useEffect(() => {
    if (!autoFit || !scrollContainerRef.current) return
    const el = scrollContainerRef.current

    const updateWidth = () => {
      setContainerWidth(el.clientWidth)
    }

    updateWidth()
    const observer = new ResizeObserver(updateWidth)
    observer.observe(el)

    return () => observer.disconnect()
  }, [autoFit])

  const weeks = useMemo(() => groupIntoWeeks(contributions), [contributions])
  const monthLabels = useMemo(() => buildMonthLabels(weeks), [weeks])

  const dayLabelColWidth = 30
  const effectiveCellSize = useMemo(() => {
    if (!autoFit || weeks.length === 0 || containerWidth === 0) return cellSize
    const available = containerWidth - dayLabelColWidth - cellGap * (weeks.length - 1) - 8
    const computed = Math.floor(available / weeks.length)
    // Keep readable minimum size with horizontal scroll fallback on very narrow screens
    return Math.max(10, Math.min(cellSize + 4, computed))
  }, [autoFit, cellGap, cellSize, containerWidth, weeks.length])

  const gridWidth =
    weeks.length > 0
      ? weeks.length * effectiveCellSize + (weeks.length - 1) * cellGap
      : 0

  const handleCellEnter = (
    day: ContributionDay,
    target: HTMLElement
  ) => {
    const parent = scrollContainerRef.current
    if (!parent) return
    const parentRect = parent.getBoundingClientRect()
    const cellRect = target.getBoundingClientRect()
    setHovered({
      day,
      x: cellRect.left - parentRect.left + cellRect.width / 2 + parent.scrollLeft,
      y: cellRect.top - parentRect.top,
    })
  }

  return (
    <div className={cn('w-full space-y-4', className)}>
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          {totalContributions !== null ? (
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              <span className={cn('font-mono font-semibold', palette.accentText)}>
                {totalContributions.toLocaleString()}
              </span>{' '}
              contributions in the last {clampedMonths === 12 ? 'year' : `${clampedMonths} months`}
            </p>
          ) : loading ? (
            <div className="h-5 w-52 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              GitHub contribution graph
            </p>
          )}
        </div>

        {showAccount && (
          <a
            href={`https://github.com/${encodeURIComponent(account)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono font-medium border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 hover:border-blue-300 dark:hover:border-blue-500/40 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            <span>@{account}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>

      {/* Scrollable / Auto-Fitted Grid */}
      <div
        ref={scrollContainerRef}
        onMouseLeave={() => setHovered(null)}
        className="relative w-full overflow-x-auto pb-2"
      >
        {loading ? (
          <div className="flex gap-1 py-4 min-w-[520px]">
            {Array.from({ length: 40 }).map((_, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-1">
                {Array.from({ length: 7 }).map((__, dIdx) => (
                  <div
                    key={dIdx}
                    className="w-3 h-3 rounded-[3px] bg-slate-200/75 dark:bg-[#161b22] animate-pulse"
                  />
                ))}
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 px-4 py-8 text-center">
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {error}
            </p>
          </div>
        ) : (
          <div
            className="relative inline-block min-w-max"
            style={{ width: gridWidth + dayLabelColWidth }}
          >
            {/* Month Labels */}
            <div
              className="relative h-5 mb-1.5 text-[10px] font-mono text-slate-500 dark:text-slate-400"
              style={{ marginLeft: dayLabelColWidth, width: gridWidth }}
            >
              {monthLabels.map((item) => (
                <span
                  key={`${item.label}-${item.weekIndex}`}
                  className="absolute top-0 whitespace-nowrap"
                  style={{
                    left: item.weekIndex * (effectiveCellSize + cellGap),
                  }}
                >
                  {item.label}
                </span>
              ))}
            </div>

            <div className="flex items-start">
              {/* Weekday Labels */}
              <div
                className="shrink-0 flex flex-col justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400 pr-2 select-none"
                style={{
                  width: dayLabelColWidth,
                  height: 7 * effectiveCellSize + 6 * cellGap,
                }}
              >
                <span className="h-3 leading-3 opacity-0">Sun</span>
                <span className="h-3 leading-3">Mon</span>
                <span className="h-3 leading-3 opacity-0">Tue</span>
                <span className="h-3 leading-3">Wed</span>
                <span className="h-3 leading-3 opacity-0">Thu</span>
                <span className="h-3 leading-3">Fri</span>
                <span className="h-3 leading-3 opacity-0">Sat</span>
              </div>

              {/* Weeks Grid */}
              <div
                className="flex"
                style={{ gap: cellGap }}
                role="grid"
                aria-label={`GitHub contributions for ${account}`}
              >
                {weeks.map((week, wIdx) => (
                  <div
                    key={wIdx}
                    className="flex flex-col"
                    style={{ gap: cellGap }}
                    role="row"
                  >
                    {week.map((day, dIdx) => {
                      if (!day) {
                        return (
                          <div
                            key={dIdx}
                            aria-hidden="true"
                            style={{
                              width: effectiveCellSize,
                              height: effectiveCellSize,
                            }}
                          />
                        )
                      }

                      const seed = wIdx * 7 + dIdx + 1
                      const isTwinkleCandidate =
                        !prefersReducedMotion &&
                        ambientEffect === 'twinkle' &&
                        day.level > 0 &&
                        clampedIntensity > 0 &&
                        deterministicHash(seed) > 0.62

                      const entryDelay =
                        animation === 'wave'
                          ? wIdx * 0.014 + dIdx * 0.01
                          : animation === 'fade'
                            ? deterministicHash(seed) * 0.25
                            : 0

                      const minOpacity = Math.max(0.5, 1 - clampedIntensity * 0.65)
                      const label = `${day.count} contribution${
                        day.count === 1 ? '' : 's'
                      } on ${formatTooltipDate(day.date)}`

                      return (
                        <motion.button
                          key={day.date}
                          type="button"
                          role="gridcell"
                          aria-label={label}
                          initial={
                            prefersReducedMotion || animation === 'none'
                              ? false
                              : { opacity: 0, scale: 0.72 }
                          }
                          whileInView={
                            prefersReducedMotion || animation === 'none'
                              ? undefined
                              : isTwinkleCandidate
                                ? {
                                    opacity: [1, minOpacity, 1],
                                    scale: 1,
                                  }
                                : { opacity: 1, scale: 1 }
                          }
                          viewport={{ once: true, amount: 'some' }}
                          transition={
                            isTwinkleCandidate
                              ? {
                                  scale: {
                                    duration: 0.28,
                                    delay: entryDelay,
                                    ease: 'easeOut',
                                  },
                                  opacity: {
                                    duration: 2.6 + deterministicHash(seed + 13) * 2.4,
                                    delay: 0.5 + deterministicHash(seed + 7) * 2.5,
                                    repeat: Infinity,
                                    ease: 'easeInOut',
                                  },
                                }
                              : {
                                  duration: 0.26,
                                  delay: entryDelay,
                                  ease: 'easeOut',
                                }
                          }
                          onMouseEnter={(e) => handleCellEnter(day, e.currentTarget)}
                          onFocus={(e) => handleCellEnter(day, e.currentTarget)}
                          onBlur={() => setHovered(null)}
                          className={cn(
                            'border transition-transform duration-150 hover:scale-125 hover:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#090D16] cursor-default',
                            palette.cells[day.level]
                          )}
                          style={{
                            width: effectiveCellSize,
                            height: effectiveCellSize,
                            borderRadius: cellRadius,
                          }}
                        />
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Tooltip */}
            {hovered && (
              <div
                role="tooltip"
                className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-full -mt-2 px-2.5 py-1.5 rounded-lg text-[11px] font-mono whitespace-nowrap shadow-lg border bg-slate-900 text-slate-100 border-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:border-white/20"
                style={{
                  left: hovered.x,
                  top: hovered.y,
                }}
              >
                <span className="font-semibold">
                  {hovered.day.count} contribution{hovered.day.count === 1 ? '' : 's'}
                </span>{' '}
                <span className="opacity-75">
                  on {formatTooltipDate(hovered.day.date)}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer / Legend */}
      {showLegend && !error && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] font-mono text-slate-500 dark:text-slate-400">
          <span>
            Live data via GitHub public contributions
          </span>
          <div className="flex items-center gap-1.5">
            <span>Less</span>
            <div className="flex items-center gap-1">
              {palette.cells.map((cellClass, level) => (
                <span
                  key={level}
                  aria-hidden="true"
                  className={cn('inline-block w-3 h-3 border', cellClass)}
                  style={{ borderRadius: cellRadius }}
                />
              ))}
            </div>
            <span>More</span>
          </div>
        </div>
      )}
    </div>
  )
}
