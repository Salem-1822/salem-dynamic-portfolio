'use client'

import { useRef, type PointerEvent as ReactPointerEvent } from 'react'
import type { Profile } from '@prisma/client'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { ArrowDownRight, Download, ExternalLink, Mail, MapPin } from 'lucide-react'
import { GitHubIcon, LinkedInIcon } from './SocialIcons'
import PortraitCutout from './PortraitCutout'

interface HeroSectionProps {
  profile: Profile | null
  activeCv: {
    fileName: string
    fileUrl: string
  } | null
}

export default function HeroSection({
  profile,
  activeCv,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null)
  const prefersReducedMotion = useReducedMotion()

  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const rawRotate = useMotionValue(0)

  const magneticX = useSpring(rawX, { stiffness: 75, damping: 20, mass: 0.8 })
  const magneticY = useSpring(rawY, { stiffness: 75, damping: 20, mass: 0.8 })
  const magneticRotate = useSpring(rawRotate, { stiffness: 70, damping: 22, mass: 0.9 })

  const handlePointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || e.pointerType === 'touch') return
    const rect = sectionRef.current?.getBoundingClientRect()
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

  const fullName = profile?.fullName || 'Salem Zaafrou'
  const headline =
    profile?.headline || 'Full-Stack Web Developer & Cybersecurity Enthusiast'
  const bio =
    profile?.bio ||
    'Building secure, resilient, and high-performance web applications with modern full-stack architectures.'
  const location = profile?.location || 'Marrakech, Morocco'
  const email = profile?.email || 'salemzaafrou@gmail.com'

  return (
    <section
      ref={sectionRef}
      id="about"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative z-20 scroll-mt-20 overflow-hidden bg-transparent transition-colors duration-300"
    >
      {/* Architectural "SZ" typographic backdrop strictly scoped inside #about */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 z-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_76%_24%,rgba(59,130,246,0.10),rgba(99,102,241,0.06)_42%,rgba(6,182,212,0.03)_62%,transparent_76%)] dark:bg-[radial-gradient(ellipse_65%_55%_at_76%_24%,rgba(59,130,246,0.16),rgba(99,102,241,0.10)_42%,transparent_76%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_45%_40%_at_18%_75%,rgba(59,130,246,0.05),transparent_70%)] dark:bg-[radial-gradient(ellipse_45%_40%_at_18%_75%,rgba(59,130,246,0.08),transparent_70%)]" />

        {/* Subtle magnetic pointer-reactive "SZ" editorial lettering (letters only, no badge/frame) */}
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
              className="w-[82%] sm:w-[74%] max-w-[820px] h-auto dark:drop-shadow-[0_0_28px_rgba(59,130,246,0.14)]"
              fill="none"
            >
              <defs>
                {/* Light Mode: clear slate / royal blue / indigo directional tint & stroke */}
                <linearGradient id="aboutSzFillLight" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#334155" stopOpacity="0.065" />
                  <stop offset="50%" stopColor="#2563eb" stopOpacity="0.055" />
                  <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.04" />
                </linearGradient>
                <linearGradient id="aboutSzStrokeLight" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#475569" stopOpacity="0.22" />
                  <stop offset="50%" stopColor="#2563eb" stopOpacity="0.20" />
                  <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.18" />
                </linearGradient>

                {/* Midnight Slate Dark Mode: balanced electric-blue / indigo / cyan */}
                <linearGradient id="aboutSzFillDark" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.055" />
                  <stop offset="50%" stopColor="#818cf8" stopOpacity="0.045" />
                  <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.035" />
                </linearGradient>
                <linearGradient id="aboutSzStrokeDark" x1="0%" y1="0%" x2="100%" y2="0%">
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
                fill="url(#aboutSzFillLight)"
                stroke="url(#aboutSzStrokeLight)"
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
                fill="url(#aboutSzFillDark)"
                stroke="url(#aboutSzStrokeDark)"
                strokeWidth="1.75"
                className="font-sans hidden dark:inline"
              >
                SZ
              </text>
            </svg>
          </div>
        </motion.div>

        {/* Subtle editorial bottom-left index line */}
        <div className="hidden sm:flex items-center gap-3 absolute bottom-6 left-6 lg:left-10 text-[10px] font-mono uppercase tracking-[0.28em] text-slate-400/70 dark:text-slate-600/80">
          <span>00 // Profile</span>
          <span className="h-px w-12 bg-slate-300/80 dark:bg-slate-700/70" />
        </div>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-20">
        <div className="flex flex-col-reverse lg:flex-row lg:items-center justify-between gap-10 lg:gap-12">
          <div className="max-w-2xl space-y-6">
            {/* Location & Availability Pill */}
            <div className="inline-flex flex-wrap items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-blue-200 dark:border-blue-500/30 bg-blue-50/90 dark:bg-blue-950/60 shadow-xs text-xs font-mono text-blue-700 dark:text-blue-300 backdrop-blur-sm">
              <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400 ring-4 ring-blue-200/80 dark:ring-blue-500/25 animate-pulse" />
              <span className="font-medium">
                Available for Full-Stack &amp; Security Roles
              </span>
              <span className="text-blue-300 dark:text-blue-700">|</span>
              <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400">
                <MapPin className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                {location}
              </span>
            </div>

            {/* Name & Headline */}
            <div className="space-y-3">
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-slate-100 break-words">
                {fullName}
              </h1>
              <p className="text-base sm:text-xl text-slate-700 dark:text-slate-300 font-medium leading-snug">
                {headline}
              </p>
            </div>

            {/* Bio */}
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              {bio}
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 pt-2">
              <a
                href="#projects"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 dark:hover:bg-blue-500 shadow-sm hover:shadow-md transition-all"
              >
                <span>View Projects</span>
                <ArrowDownRight className="w-4 h-4" />
              </a>

              {activeCv && (
                <>
                  <a
                    href="/api/cv/download"
                    download={activeCv.fileName}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#0F172A]/90 text-slate-800 dark:text-slate-200 text-sm font-medium hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-xs transition-all"
                  >
                    <Download className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                    <span>Download CV</span>
                  </a>

                  <a
                    href={activeCv.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Open ${activeCv.fileName} in new tab`}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-3 min-h-[44px] rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/70 text-slate-600 dark:text-slate-400 text-xs font-mono hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-200 dark:hover:border-blue-500/40 hover:bg-blue-50/50 dark:hover:bg-blue-950/40 transition-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Preview PDF</span>
                  </a>
                </>
              )}
            </div>

            {/* Social / Contact Links */}
            <div className="flex flex-wrap items-center gap-5 pt-4 border-t border-slate-200/80 dark:border-slate-800/80 text-xs font-mono text-slate-600 dark:text-slate-400">
              {profile?.githubUrl && (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  <GitHubIcon className="w-4 h-4" />
                  <span>GitHub</span>
                </a>
              )}

              {profile?.linkedinUrl && (
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  <LinkedInIcon className="w-4 h-4" />
                  <span>LinkedIn</span>
                </a>
              )}

              <a
                href={`mailto:${email}`}
                className="inline-flex items-center gap-2 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>{email}</span>
              </a>
            </div>
          </div>

          {/* Mobile/Tablet Lifelike 3D Cutout Portrait (< lg) */}
          <div className="lg:hidden relative shrink-0 self-center flex items-center justify-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute w-[260px] h-[260px] sm:w-[300px] sm:h-[300px] rounded-full border border-blue-200/70 dark:border-blue-500/20 bg-gradient-to-b from-white/70 via-blue-50/30 to-transparent dark:from-slate-800/35 dark:via-blue-950/20 dark:to-transparent shadow-[inset_0_1px_0_0_rgba(255,255,255,0.9)] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]"
            />
            <PortraitCutout
              alt={fullName}
              fallbackSrc={profile?.avatarUrl}
              maxTilt={8}
              showBadge
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 768px) 80vw, 455px"
              className="w-[260px] h-[320px] sm:w-[300px] sm:h-[370px]"
            />
          </div>

          {/* Desktop Stationary 3D Cutout Portrait (lg+) */}
          <div className="hidden lg:flex relative z-30 shrink-0 w-[350px] h-[430px] items-center justify-center">
            {/* Stationary architectural glass halo & gradient ring staging the Hero cutout */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div className="absolute w-[340px] h-[340px] rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.10)_0%,rgba(99,102,241,0.06)_48%,transparent_72%)] dark:bg-[radial-gradient(circle,rgba(59,130,246,0.18)_0%,rgba(99,102,241,0.10)_48%,transparent_72%)] blur-2xl" />
              <div className="absolute w-[320px] h-[320px] rounded-full border border-blue-200/70 dark:border-blue-500/20 bg-gradient-to-b from-white/75 via-blue-50/25 to-transparent dark:from-slate-900/50 dark:via-blue-950/20 dark:to-transparent backdrop-blur-[2px] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.95),0_12px_36px_-14px_rgba(37,99,235,0.14)] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06),0_12px_36px_-14px_rgba(37,99,235,0.22)]" />
              <div className="absolute w-[380px] h-[380px] rounded-full border border-dashed border-slate-300/65 dark:border-slate-700/55" />
            </div>

            <div className="relative z-30 w-[350px] h-[430px]">
              <PortraitCutout
                alt={fullName}
                fallbackSrc={profile?.avatarUrl}
                maxTilt={8}
                showBadge
                idleFloat
                priority
                sizes="(max-width: 768px) 80vw, 455px"
                className="w-full h-full"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
