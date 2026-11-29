'use client'

import type { ReactNode, RefObject } from 'react'
import type { Profile } from '@prisma/client'
import { ArrowDownRight, Download, ExternalLink, Mail, MapPin } from 'lucide-react'
import { GitHubIcon, LinkedInIcon } from './SocialIcons'
import PortraitCutout from './PortraitCutout'

interface HeroSectionProps {
  profile: Profile | null
  activeCv: {
    fileName: string
    fileUrl: string
  } | null
  heroAnchorRef?: RefObject<HTMLDivElement | null>
  desktopPortrait?: ReactNode
}

export default function HeroSection({
  profile,
  activeCv,
  heroAnchorRef,
  desktopPortrait,
}: HeroSectionProps) {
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
      id="about"
      className="relative z-20 scroll-mt-20 border-b border-slate-200/80 dark:border-slate-800/80 bg-[#FAFAFA] dark:bg-[#090D16] transition-colors duration-300"
    >
      {/* Clipped background canvas (kept separate so the 3D portrait can glide cleanly below Hero) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] dark:bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:24px_24px] opacity-45 dark:opacity-50" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_75%_15%,rgba(37,99,235,0.09),rgba(99,102,241,0.05),transparent_70%)] dark:bg-[radial-gradient(ellipse_70%_55%_at_75%_18%,rgba(59,130,246,0.16),rgba(99,102,241,0.10),transparent_70%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#FAFAFA]/90 dark:to-[#090D16]/95" />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-20">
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
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {fullName}
              </h1>
              <p className="text-lg sm:text-xl text-slate-700 dark:text-slate-300 font-medium leading-snug">
                {headline}
              </p>
            </div>

            {/* Bio */}
            <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              {bio}
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 dark:hover:bg-blue-500 shadow-sm hover:shadow-md transition-all"
              >
                <span>View Projects</span>
                <ArrowDownRight className="w-4 h-4" />
              </a>

              {activeCv && (
                <>
                  <a
                    href="/api/cv/download"
                    download={activeCv.fileName}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#0F172A]/90 text-slate-800 dark:text-slate-200 text-sm font-medium hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-xs transition-all"
                  >
                    <Download className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                    <span>Download CV</span>
                  </a>

                  <a
                    href={activeCv.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Open ${activeCv.fileName} in new tab`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-3 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/70 text-slate-600 dark:text-slate-400 text-xs font-mono hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-200 dark:hover:border-blue-500/40 hover:bg-blue-50/50 dark:hover:bg-blue-950/40 transition-all"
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
          <div className="lg:hidden shrink-0 self-center">
            <PortraitCutout
              alt={fullName}
              fallbackSrc={profile?.avatarUrl}
              maxTilt={8}
              showBadge
              className="w-[260px] h-[320px] sm:w-[300px] sm:h-[370px]"
            />
          </div>

          {/* Desktop 3D Scroll-Stage Portrait Origin Anchor (lg+) */}
          <div
            ref={heroAnchorRef}
            className="hidden lg:flex relative z-30 shrink-0 w-[350px] h-[430px] items-center justify-center"
          >
            {desktopPortrait}
          </div>
        </div>
      </div>
    </section>
  )
}
