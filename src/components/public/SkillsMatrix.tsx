'use client'

import type { Skill, SkillCategory } from '@prisma/client'
import { motion, useReducedMotion } from 'framer-motion'
import { Database, Layers, Server, Shield, Sparkles, Wrench } from 'lucide-react'
import PortraitCutout from './PortraitCutout'
import Tilt3DCard from './Tilt3DCard'

interface SkillsMatrixProps {
  skills: Skill[]
  portraitAlt?: string
  portraitFallbackSrc?: string | null
}

const LEFT_CATEGORIES: SkillCategory[] = ['FRONTEND', 'DATABASE', 'AI_TOOLS']
const RIGHT_CATEGORIES: SkillCategory[] = ['BACKEND', 'DEVOPS_TOOLS', 'SECURITY']
const CATEGORY_ORDER: SkillCategory[] = [...LEFT_CATEGORIES, ...RIGHT_CATEGORIES]

const CATEGORY_META: Record<
  SkillCategory,
  {
    label: string
    tag: string
    icon: typeof Layers
    iconBadgeClass: string
    pillHoverClass: string
  }
> = {
  FRONTEND: {
    label: 'Frontend',
    tag: 'UI & Client',
    icon: Layers,
    iconBadgeClass:
      'bg-blue-50 border-blue-200/80 text-blue-600 dark:bg-blue-500/10 dark:border-blue-500/25 dark:text-blue-400',
    pillHoverClass:
      'hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-700 dark:hover:border-blue-500/40 dark:hover:bg-blue-500/10 dark:hover:text-blue-200',
  },
  BACKEND: {
    label: 'Backend',
    tag: 'APIs & Logic',
    icon: Server,
    iconBadgeClass:
      'bg-indigo-50 border-indigo-200/80 text-indigo-600 dark:bg-indigo-500/10 dark:border-indigo-500/25 dark:text-indigo-400',
    pillHoverClass:
      'hover:border-indigo-300 hover:bg-indigo-50/70 hover:text-indigo-700 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-200',
  },
  DATABASE: {
    label: 'Database',
    tag: 'Data & Storage',
    icon: Database,
    iconBadgeClass:
      'bg-emerald-50 border-emerald-200/80 text-emerald-600 dark:bg-emerald-500/10 dark:border-emerald-500/25 dark:text-emerald-400',
    pillHoverClass:
      'hover:border-emerald-300 hover:bg-emerald-50/70 hover:text-emerald-700 dark:hover:border-emerald-500/40 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-200',
  },
  DEVOPS_TOOLS: {
    label: 'DevOps & Tools',
    tag: 'Infra & CI/CD',
    icon: Wrench,
    iconBadgeClass:
      'bg-amber-50 border-amber-200/80 text-amber-600 dark:bg-amber-500/10 dark:border-amber-500/25 dark:text-amber-400',
    pillHoverClass:
      'hover:border-amber-300 hover:bg-amber-50/70 hover:text-amber-700 dark:hover:border-amber-500/40 dark:hover:bg-amber-500/10 dark:hover:text-amber-200',
  },
  SECURITY: {
    label: 'Security',
    tag: 'AppSec & Defense',
    icon: Shield,
    iconBadgeClass:
      'bg-slate-100 border-slate-200 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300',
    pillHoverClass:
      'hover:border-slate-300 hover:bg-slate-200/70 hover:text-slate-900 dark:hover:border-slate-600 dark:hover:bg-slate-700/60 dark:hover:text-white',
  },
  AI_TOOLS: {
    label: 'AI & Tools',
    tag: 'Models & Productivity',
    icon: Sparkles,
    iconBadgeClass:
      'bg-violet-50 border-violet-200/80 text-violet-600 dark:bg-violet-500/10 dark:border-violet-500/25 dark:text-violet-400',
    pillHoverClass:
      'hover:border-violet-300 hover:bg-violet-50/70 hover:text-violet-700 dark:hover:border-violet-500/40 dark:hover:bg-violet-500/10 dark:hover:text-violet-200',
  },
}

interface SkillGroup {
  category: SkillCategory
  meta: (typeof CATEGORY_META)[SkillCategory]
  items: Skill[]
}

function SkillCategoryCard({ group }: { group: SkillGroup }) {
  const { meta, items } = group
  const Icon = meta.icon

  return (
    <div className="glass-card h-full rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="flex items-center justify-between border-b border-slate-200/70 dark:border-slate-800/80 pb-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-lg border flex items-center justify-center ${meta.iconBadgeClass}`}
          >
            <Icon className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {meta.label}
            </h3>
            <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              {meta.tag}
            </p>
          </div>
        </div>

        <span className="text-xs font-mono font-medium text-slate-600 dark:text-slate-300 px-2.5 py-0.5 rounded-full border border-slate-200/80 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/70">
          {String(items.length).padStart(2, '0')}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200/90 dark:border-slate-800/90 bg-slate-50/70 dark:bg-slate-900/40 px-4 py-5 text-center">
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
            No items added yet.
          </p>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2.5">
          {items.map((skill) => (
            <span
              key={skill.id}
              className={`inline-flex items-center px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-medium tracking-tight border transition-colors duration-200 bg-slate-100/80 border-slate-200 text-slate-800 dark:bg-white/[0.04] dark:border-white/10 dark:text-slate-100 ${meta.pillHoverClass}`}
            >
              {skill.name}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

const STAGGER_ORDER: SkillCategory[] = [
  'FRONTEND',
  'BACKEND',
  'DATABASE',
  'DEVOPS_TOOLS',
  'AI_TOOLS',
  'SECURITY',
]

function StaggeredSkillNode({
  group,
  index,
  initialOffset,
  reducedMotion,
  className = '',
}: {
  group: SkillGroup
  index: number
  initialOffset?: { x: number; y: number; scale?: number }
  reducedMotion: boolean
  className?: string
}) {
  const initialState = reducedMotion
    ? false
    : initialOffset
      ? {
          opacity: 0,
          x: initialOffset.x,
          y: initialOffset.y,
          scale: initialOffset.scale ?? 0.85,
        }
      : { opacity: 0, y: 24 }

  return (
    <motion.div
      initial={initialState}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        type: 'spring',
        stiffness: 95,
        damping: 18,
        mass: 0.8,
        delay: reducedMotion ? 0 : index * 0.08,
      }}
      style={{ perspective: 1200, willChange: 'transform, opacity' }}
      className={className}
    >
      <Tilt3DCard
        maxTilt={3.5}
        perspective={1200}
        scale={1}
        glare
        glareMaxOpacity={0.22}
        className="h-full rounded-2xl"
      >
        <SkillCategoryCard group={group} />
      </Tilt3DCard>
    </motion.div>
  )
}

export default function SkillsMatrix({
  skills,
  portraitAlt = 'Salem Zaafrou',
  portraitFallbackSrc,
}: SkillsMatrixProps) {
  const prefersReducedMotion = Boolean(useReducedMotion())

  const buildGroup = (category: SkillCategory): SkillGroup => ({
    category,
    meta: CATEGORY_META[category],
    items: skills.filter((s) => s.category === category),
  })

  const leftGroups = LEFT_CATEGORIES.map(buildGroup)
  const rightGroups = RIGHT_CATEGORIES.map(buildGroup)
  const grouped = CATEGORY_ORDER.map(buildGroup)

  return (
    <section
      id="skills"
      className="relative z-10 scroll-mt-20 py-20 sm:py-24 bg-white/45 dark:bg-slate-900/20 overflow-hidden transition-colors duration-300"
    >
      {/* Subtle architectural "SZ" typographic watermark strictly inside #skills */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden"
      >
        <svg
          viewBox="0 0 600 320"
          className="w-[82%] max-w-[920px] h-auto"
          fill="none"
        >
          <text
            x="50%"
            y="52%"
            dominantBaseline="central"
            textAnchor="middle"
            fontSize="270"
            fontWeight="800"
            letterSpacing="-14"
            strokeWidth="1.5"
            className="font-sans fill-slate-900/[0.025] stroke-slate-400/25 dark:fill-slate-100/[0.025] dark:stroke-slate-600/30"
          >
            SZ
          </text>
        </svg>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400">
              01 // Capabilities
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Technical Skills Matrix
            </h2>
          </div>
        </div>

        <>
          {/* Desktop (lg+): 3-Column Balanced Grid with Vertically Centered Portrait Pedestal */}
          <div className="hidden lg:block relative py-4">
            {/* Concentric Orbital Rings & Radial Connectors Centered Behind Portrait */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center z-0"
            >
              <div className="relative w-[700px] h-[460px] flex items-center justify-center">
                {/* Soft central radial mesh aura */}
                <div className="absolute w-[420px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.11)_0%,rgba(99,102,241,0.06)_45%,rgba(6,182,212,0.03)_66%,transparent_76%)] dark:bg-[radial-gradient(circle,rgba(59,130,246,0.18)_0%,rgba(99,102,241,0.10)_48%,transparent_76%)] blur-xl" />

                {/* Inner telemetry ring */}
                <div className="absolute w-[310px] h-[310px] rounded-full border border-blue-300/75 dark:border-blue-500/30 shadow-[0_0_24px_rgba(59,130,246,0.08)]" />

                {/* Rotating dashed orbital ring with subtle blue accent nodes */}
                <motion.div
                  animate={prefersReducedMotion ? undefined : { rotate: 360 }}
                  transition={
                    prefersReducedMotion
                      ? undefined
                      : {
                          duration: 48,
                          repeat: Infinity,
                          ease: 'linear',
                        }
                  }
                  className="absolute w-[470px] h-[470px] rounded-full border border-dashed border-slate-300/90 dark:border-slate-600/75"
                >
                  <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-blue-600/85 dark:bg-blue-400/90 ring-4 ring-blue-100 dark:ring-blue-500/25" />
                  <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-indigo-500/75 dark:bg-indigo-400/80 ring-4 ring-indigo-100 dark:ring-indigo-500/20" />
                </motion.div>

                {/* Outer architectural orbital halo */}
                <div className="absolute w-[650px] h-[650px] rounded-full border border-slate-300/65 dark:border-slate-800/90" />

                {/* Symmetrical radial spoke hairlines linking center pedestal to all 6 skill nodes */}
                <svg
                  viewBox="0 0 700 460"
                  className="absolute inset-0 w-full h-full"
                  fill="none"
                >
                  <line
                    x1="350"
                    y1="230"
                    x2="40"
                    y2="80"
                    strokeWidth="1.2"
                    strokeDasharray="4 5"
                    className="stroke-slate-300/80 dark:stroke-slate-700/80"
                  />
                  <line
                    x1="350"
                    y1="230"
                    x2="40"
                    y2="230"
                    strokeWidth="1.2"
                    strokeDasharray="4 5"
                    className="stroke-slate-300/80 dark:stroke-slate-700/80"
                  />
                  <line
                    x1="350"
                    y1="230"
                    x2="40"
                    y2="380"
                    strokeWidth="1.2"
                    strokeDasharray="4 5"
                    className="stroke-slate-300/80 dark:stroke-slate-700/80"
                  />
                  <line
                    x1="350"
                    y1="230"
                    x2="660"
                    y2="80"
                    strokeWidth="1.2"
                    strokeDasharray="4 5"
                    className="stroke-slate-300/80 dark:stroke-slate-700/80"
                  />
                  <line
                    x1="350"
                    y1="230"
                    x2="660"
                    y2="230"
                    strokeWidth="1.2"
                    strokeDasharray="4 5"
                    className="stroke-slate-300/80 dark:stroke-slate-700/80"
                  />
                  <line
                    x1="350"
                    y1="230"
                    x2="660"
                    y2="380"
                    strokeWidth="1.2"
                    strokeDasharray="4 5"
                    className="stroke-slate-300/80 dark:stroke-slate-700/80"
                  />
                  <circle cx="40" cy="80" r="3" className="fill-blue-400/75 dark:fill-blue-500/65" />
                  <circle cx="40" cy="230" r="3" className="fill-blue-400/75 dark:fill-blue-500/65" />
                  <circle cx="40" cy="380" r="3" className="fill-blue-400/75 dark:fill-blue-500/65" />
                  <circle cx="660" cy="80" r="3" className="fill-blue-400/75 dark:fill-blue-500/65" />
                  <circle cx="660" cy="230" r="3" className="fill-blue-400/75 dark:fill-blue-500/65" />
                  <circle cx="660" cy="380" r="3" className="fill-blue-400/75 dark:fill-blue-500/65" />
                </svg>
              </div>
            </div>

            {/* 3-Column Layout: Left (Frontend, Database, AI & Tools) | Center (Portrait) | Right (Backend, DevOps & Tools, Security) */}
            <div className="relative z-10 grid grid-cols-12 gap-7 items-stretch">
              {/* Left Column (slides outward from behind/below center portrait) */}
              <div className="relative z-10 col-span-4 flex flex-col gap-7">
                {leftGroups.map((group, colIdx) => (
                  <StaggeredSkillNode
                    key={group.category}
                    group={group}
                    index={STAGGER_ORDER.indexOf(group.category)}
                    initialOffset={{
                      x: 110,
                      y: colIdx === 0 ? 48 : colIdx === 1 ? 36 : 16,
                      scale: 0.85,
                    }}
                    reducedMotion={prefersReducedMotion}
                  />
                ))}
              </div>

              {/* Center Focal Portrait Pedestal (elevated above cards during entrance) */}
              <div className="relative z-20 col-span-4 flex items-center justify-center">
                <div className="relative w-[300px] flex flex-col items-center justify-center">
                  <PortraitCutout
                    alt={portraitAlt}
                    fallbackSrc={portraitFallbackSrc}
                    maxTilt={6}
                    showBadge={false}
                    idleFloat={!prefersReducedMotion}
                    sizes="295px"
                    className="w-[295px] h-[360px]"
                  />

                  {/* Glowing 3D Pedestal Ring */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none relative -mt-2 flex flex-col items-center"
                  >
                    <div className="w-64 h-14 -mb-8 rounded-[100%] bg-blue-500/15 dark:bg-blue-500/25 blur-xl" />
                    <div className="w-56 h-10 rounded-[100%] border border-blue-200/90 dark:border-blue-500/30 bg-gradient-to-b from-blue-50/85 to-white/95 dark:from-blue-950/60 dark:to-slate-900/95 shadow-[0_8px_28px_rgba(37,99,235,0.14)] dark:shadow-[0_8px_28px_rgba(37,99,235,0.22)] flex items-center justify-center">
                      <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.2em] text-blue-600/90 dark:text-blue-400">
                        Core Stack
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column (slides outward from behind/below center portrait) */}
              <div className="relative z-10 col-span-4 flex flex-col gap-7">
                {rightGroups.map((group, colIdx) => (
                  <StaggeredSkillNode
                    key={group.category}
                    group={group}
                    index={STAGGER_ORDER.indexOf(group.category)}
                    initialOffset={{
                      x: -110,
                      y: colIdx === 0 ? 48 : colIdx === 1 ? 36 : 16,
                      scale: 0.85,
                    }}
                    reducedMotion={prefersReducedMotion}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Mobile & Tablet (< lg): Clean Top-Centered Portrait + Stacked Cards */}
          <div className="lg:hidden space-y-8">
            <div className="relative flex flex-col items-center justify-center py-4">
              {/* Compact glowing orbital halo */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute w-64 h-64 sm:w-72 sm:h-72 rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.10)_0%,rgba(99,102,241,0.05)_50%,transparent_72%)] dark:bg-[radial-gradient(circle,rgba(59,130,246,0.16)_0%,transparent_72%)] blur-xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute w-56 h-56 sm:w-72 sm:h-72 rounded-full border border-dashed border-blue-300/80 dark:border-blue-500/30"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute w-68 h-68 sm:w-80 sm:h-80 rounded-full border border-slate-300/70 dark:border-slate-800/80"
              />

              <PortraitCutout
                alt={portraitAlt}
                fallbackSrc={portraitFallbackSrc}
                maxTilt={5}
                showBadge={false}
                sizes="220px"
                className="w-[220px] h-[270px]"
              />

              <div className="mt-2 px-3 py-1 rounded-full border border-blue-200 dark:border-blue-500/30 bg-blue-50/90 dark:bg-blue-950/60 text-[10px] font-mono font-semibold uppercase tracking-[0.18em] text-blue-700 dark:text-blue-300">
                Core Stack Architecture
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {grouped.map((group, idx) => (
                <StaggeredSkillNode
                  key={group.category}
                  group={group}
                  index={idx}
                  reducedMotion={prefersReducedMotion}
                  className="h-full"
                />
              ))}
            </div>
          </div>
        </>
      </div>
    </section>
  )
}
