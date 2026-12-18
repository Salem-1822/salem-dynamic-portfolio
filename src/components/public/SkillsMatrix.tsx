'use client'

import type { RefObject } from 'react'
import type { Skill, SkillCategory } from '@prisma/client'
import { motion, type MotionValue } from 'framer-motion'
import { Database, Layers, Server, Shield, Wrench } from 'lucide-react'
import PortraitCutout from './PortraitCutout'
import Tilt3DCard from './Tilt3DCard'

interface SkillsMatrixProps {
  skills: Skill[]
  skillsAnchorRef?: RefObject<HTMLDivElement | null>
  pedestalOpacity?: MotionValue<number>
  pedestalScale?: MotionValue<number>
  portraitAlt?: string
  portraitFallbackSrc?: string | null
}

const CATEGORY_ORDER: SkillCategory[] = [
  'FRONTEND',
  'BACKEND',
  'DATABASE',
  'DEVOPS_TOOLS',
  'SECURITY',
]

const CATEGORY_META: Record<
  SkillCategory,
  { label: string; tag: string; icon: typeof Layers; iconBadgeClass: string }
> = {
  FRONTEND: {
    label: 'Frontend',
    tag: 'UI & Client',
    icon: Layers,
    iconBadgeClass:
      'bg-blue-50 border-blue-200/80 text-blue-600 dark:bg-blue-500/10 dark:border-blue-500/25 dark:text-blue-400',
  },
  BACKEND: {
    label: 'Backend',
    tag: 'APIs & Logic',
    icon: Server,
    iconBadgeClass:
      'bg-indigo-50 border-indigo-200/80 text-indigo-600 dark:bg-indigo-500/10 dark:border-indigo-500/25 dark:text-indigo-400',
  },
  DATABASE: {
    label: 'Database',
    tag: 'Data & Storage',
    icon: Database,
    iconBadgeClass:
      'bg-emerald-50 border-emerald-200/80 text-emerald-600 dark:bg-emerald-500/10 dark:border-emerald-500/25 dark:text-emerald-400',
  },
  DEVOPS_TOOLS: {
    label: 'DevOps & Tools',
    tag: 'Infra & CI/CD',
    icon: Wrench,
    iconBadgeClass:
      'bg-amber-50 border-amber-200/80 text-amber-600 dark:bg-amber-500/10 dark:border-amber-500/25 dark:text-amber-400',
  },
  SECURITY: {
    label: 'Security',
    tag: 'AppSec & Defense',
    icon: Shield,
    iconBadgeClass:
      'bg-slate-100 border-slate-200 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300',
  },
}

interface SkillGroup {
  category: SkillCategory
  meta: (typeof CATEGORY_META)[SkillCategory]
  items: Skill[]
}

function SkillCategoryCard({ group }: { group: SkillGroup }) {
  const { category, meta, items } = group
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

      <div className="space-y-4">
        {items.map((skill) => (
          <div key={skill.id} className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {skill.name}
              </span>
              {skill.level !== null && (
                <span className="text-xs font-mono font-medium text-slate-500 dark:text-slate-400">
                  {skill.level}%
                </span>
              )}
            </div>

            {skill.level !== null ? (
              <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-500 dark:to-indigo-500 rounded-full"
                  style={{ width: `${skill.level}%` }}
                />
              </div>
            ) : (
              <span className="inline-block text-[11px] font-mono text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-md border border-slate-200/80 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70">
                {category}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function OrbitalSkillNode({
  group,
  initialOffset,
  delay,
  className = '',
}: {
  group: SkillGroup
  initialOffset: { x: number; y: number }
  delay: number
  className?: string
}) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        scale: 0.9,
        x: initialOffset.x,
        y: initialOffset.y,
      }}
      whileInView={{ opacity: 1, scale: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{
        type: 'spring',
        stiffness: 115,
        damping: 20,
        delay,
      }}
      style={{ perspective: 1200 }}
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
  skillsAnchorRef,
  pedestalOpacity,
  pedestalScale,
  portraitAlt = 'Salem Zaafrou',
  portraitFallbackSrc,
}: SkillsMatrixProps) {
  const grouped: SkillGroup[] = CATEGORY_ORDER.map((category) => ({
    category,
    meta: CATEGORY_META[category],
    items: skills.filter((s) => s.category === category),
  })).filter((group) => group.items.length > 0)

  const topLeft = grouped[0]
  const topRight = grouped[1]
  const bottomLeft = grouped[2]
  const bottomRight = grouped[3]
  const bottomCenter = grouped[4]
  const overflowGroups = grouped.slice(5)

  return (
    <section
      id="skills"
      className="relative z-10 scroll-mt-20 py-20 sm:py-24 bg-white/45 dark:bg-slate-900/20 overflow-x-clip transition-colors duration-300"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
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

        {grouped.length === 0 ? (
          <div className="glass-surface rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            Technical skills are being updated.
          </div>
        ) : (
          <>
            {/* Desktop (lg+): 3D Orbital Halo Encircling Centered Portrait Pedestal */}
            <div className="hidden lg:block relative pt-4 pb-4">
              {/* Concentric Orbital Rings & Radial Connectors */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[460px] flex items-center justify-center z-0"
              >
                <div className="relative w-[700px] h-[460px] flex items-center justify-center">
                  {/* Soft central radial mesh aura */}
                  <div className="absolute w-[420px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.11)_0%,rgba(99,102,241,0.06)_45%,rgba(6,182,212,0.03)_66%,transparent_76%)] dark:bg-[radial-gradient(circle,rgba(59,130,246,0.18)_0%,rgba(99,102,241,0.10)_48%,transparent_76%)] blur-xl" />

                  {/* Inner telemetry ring */}
                  <div className="absolute w-[310px] h-[310px] rounded-full border border-blue-300/75 dark:border-blue-500/30 shadow-[0_0_24px_rgba(59,130,246,0.08)]" />

                  {/* Rotating dashed orbital ring with subtle blue accent nodes */}
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 48,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                    className="absolute w-[470px] h-[470px] rounded-full border border-dashed border-slate-300/90 dark:border-slate-600/75"
                  >
                    <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-blue-600/85 dark:bg-blue-400/90 ring-4 ring-blue-100 dark:ring-blue-500/25" />
                    <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-indigo-500/75 dark:bg-indigo-400/80 ring-4 ring-indigo-100 dark:ring-indigo-500/20" />
                  </motion.div>

                  {/* Outer architectural orbital halo */}
                  <div className="absolute w-[650px] h-[650px] rounded-full border border-slate-300/65 dark:border-slate-800/90" />

                  {/* Radial spoke hairlines linking center pedestal to surrounding orbital quadrants */}
                  <svg
                    viewBox="0 0 700 460"
                    className="absolute inset-0 w-full h-full"
                    fill="none"
                  >
                    <line
                      x1="350"
                      y1="230"
                      x2="40"
                      y2="95"
                      strokeWidth="1.2"
                      strokeDasharray="4 5"
                      className="stroke-slate-300/80 dark:stroke-slate-700/80"
                    />
                    <line
                      x1="350"
                      y1="230"
                      x2="660"
                      y2="95"
                      strokeWidth="1.2"
                      strokeDasharray="4 5"
                      className="stroke-slate-300/80 dark:stroke-slate-700/80"
                    />
                    <line
                      x1="350"
                      y1="230"
                      x2="45"
                      y2="365"
                      strokeWidth="1.2"
                      strokeDasharray="4 5"
                      className="stroke-slate-300/80 dark:stroke-slate-700/80"
                    />
                    <line
                      x1="350"
                      y1="230"
                      x2="655"
                      y2="365"
                      strokeWidth="1.2"
                      strokeDasharray="4 5"
                      className="stroke-slate-300/80 dark:stroke-slate-700/80"
                    />
                    <line
                      x1="350"
                      y1="230"
                      x2="350"
                      y2="450"
                      strokeWidth="1.2"
                      strokeDasharray="4 5"
                      className="stroke-blue-300/85 dark:stroke-blue-500/40"
                    />
                    <circle cx="40" cy="95" r="3" className="fill-blue-400/75 dark:fill-blue-500/65" />
                    <circle cx="660" cy="95" r="3" className="fill-blue-400/75 dark:fill-blue-500/65" />
                    <circle cx="45" cy="365" r="3" className="fill-blue-400/75 dark:fill-blue-500/65" />
                    <circle cx="655" cy="365" r="3" className="fill-blue-400/75 dark:fill-blue-500/65" />
                    <circle cx="350" cy="450" r="3.5" className="fill-blue-600 dark:fill-blue-400" />
                  </svg>
                </div>
              </div>

              {/* 5-Node Pentagonal Orbital Formation */}
              <div className="relative z-10 grid grid-cols-12 gap-7 items-start">
                {/* Left Wing (10 o'clock & 8 o'clock) */}
                <div className="col-span-4 space-y-7 pt-4">
                  {topLeft && (
                    <OrbitalSkillNode
                      group={topLeft}
                      initialOffset={{ x: 52, y: 24 }}
                      delay={0.04}
                    />
                  )}
                  {bottomLeft && (
                    <OrbitalSkillNode
                      group={bottomLeft}
                      initialOffset={{ x: 56, y: -20 }}
                      delay={0.16}
                      className="lg:-translate-x-2"
                    />
                  )}
                </div>

                {/* Center Focal Portrait Pedestal + 6 o'clock Orbital Node */}
                <div className="col-span-4 flex flex-col items-center">
                  <div
                    ref={skillsAnchorRef}
                    className="relative mt-2 w-[300px] h-[365px] flex flex-col items-center justify-end"
                  >
                    {/* Glowing 3D Pedestal Ring unveiled as Portrait lands */}
                    <motion.div
                      aria-hidden="true"
                      style={{
                        opacity: pedestalOpacity ?? 1,
                        scale: pedestalScale ?? 1,
                      }}
                      className="pointer-events-none relative mb-1 flex flex-col items-center"
                    >
                      <div className="w-64 h-14 -mb-8 rounded-[100%] bg-blue-500/15 dark:bg-blue-500/25 blur-xl" />
                      <div className="w-56 h-10 rounded-[100%] border border-blue-200/90 dark:border-blue-500/30 bg-gradient-to-b from-blue-50/85 to-white/95 dark:from-blue-950/60 dark:to-slate-900/95 shadow-[0_8px_28px_rgba(37,99,235,0.14)] dark:shadow-[0_8px_28px_rgba(37,99,235,0.22)] flex items-center justify-center">
                        <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.2em] text-blue-600/90 dark:text-blue-400">
                          Core Stack
                        </span>
                      </div>
                    </motion.div>
                  </div>

                  {bottomCenter && (
                    <div className="w-full mt-10">
                      <OrbitalSkillNode
                        group={bottomCenter}
                        initialOffset={{ x: 0, y: -32 }}
                        delay={0.28}
                      />
                    </div>
                  )}
                </div>

                {/* Right Wing (2 o'clock & 4 o'clock) */}
                <div className="col-span-4 space-y-7 pt-4">
                  {topRight && (
                    <OrbitalSkillNode
                      group={topRight}
                      initialOffset={{ x: -52, y: 24 }}
                      delay={0.1}
                    />
                  )}
                  {bottomRight && (
                    <OrbitalSkillNode
                      group={bottomRight}
                      initialOffset={{ x: -56, y: -20 }}
                      delay={0.22}
                      className="lg:translate-x-2"
                    />
                  )}
                </div>
              </div>

              {overflowGroups.length > 0 && (
                <div className="relative z-10 grid grid-cols-3 gap-6 pt-8">
                  {overflowGroups.map((group, idx) => (
                    <OrbitalSkillNode
                      key={group.category}
                      group={group}
                      initialOffset={{ x: 0, y: 18 }}
                      delay={0.32 + idx * 0.06}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Mobile & Tablet (< lg): Clean Top-Centered Portrait + Stacked Cards */}
            <div className="lg:hidden space-y-8">
              <div className="relative flex flex-col items-center justify-center py-4">
                {/* Compact glowing orbital halo */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.10)_0%,rgba(99,102,241,0.05)_50%,transparent_72%)] dark:bg-[radial-gradient(circle,rgba(59,130,246,0.16)_0%,transparent_72%)] blur-xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute w-64 h-64 sm:w-72 sm:h-72 rounded-full border border-dashed border-blue-300/80 dark:border-blue-500/30"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute w-80 h-80 rounded-full border border-slate-300/70 dark:border-slate-800/80"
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
                {grouped.map((group) => (
                  <Tilt3DCard
                    key={group.category}
                    maxTilt={3.5}
                    perspective={1200}
                    scale={1}
                    glare
                    glareMaxOpacity={0.22}
                    className="h-full rounded-2xl"
                  >
                    <SkillCategoryCard group={group} />
                  </Tilt3DCard>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
