'use client'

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
}

export default function HeroSection({
  profile,
  activeCv,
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
      className="relative z-20 scroll-mt-20 overflow-hidden bg-transparent transition-colors duration-300"
    >
      {/* Ambient architectural mesh & subtle SVG wave background (strictly clipped inside #about) */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 z-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_76%_24%,rgba(59,130,246,0.10),rgba(99,102,241,0.06)_42%,rgba(6,182,212,0.03)_62%,transparent_76%)] dark:bg-[radial-gradient(ellipse_65%_55%_at_76%_24%,rgba(59,130,246,0.16),rgba(99,102,241,0.10)_42%,transparent_76%)]" />
        <div className="animate-about-mesh absolute inset-0 bg-[radial-gradient(ellipse_48%_44%_at_18%_75%,rgba(59,130,246,0.07),rgba(99,102,241,0.04)_45%,transparent_72%)] dark:bg-[radial-gradient(ellipse_50%_46%_at_20%_74%,rgba(37,99,235,0.14),rgba(6,182,212,0.06)_48%,transparent_74%)]" />

        {/* Layered ambient SVG waves */}
        <svg
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className="animate-about-wave-a absolute -bottom-8 -left-[10%] w-[120%] h-[220px] sm:h-[260px] opacity-80 dark:opacity-100"
          fill="none"
        >
          <defs>
            <linearGradient id="aboutWaveFillA" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.06" />
              <stop offset="50%" stopColor="#6366f1" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.04" />
            </linearGradient>
            <linearGradient id="aboutWaveStrokeA" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.0" />
              <stop offset="28%" stopColor="#3b82f6" stopOpacity="0.22" />
              <stop offset="68%" stopColor="#6366f1" stopOpacity="0.20" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <path
            d="M0,192 C240,128 460,248 740,184 C1020,120 1220,214 1440,152 L1440,320 L0,320 Z"
            fill="url(#aboutWaveFillA)"
          />
          <path
            d="M0,192 C240,128 460,248 740,184 C1020,120 1220,214 1440,152"
            stroke="url(#aboutWaveStrokeA)"
            strokeWidth="1.25"
          />
        </svg>

        <svg
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className="animate-about-wave-b absolute -bottom-10 -left-[12%] w-[124%] h-[200px] sm:h-[240px] opacity-75 dark:opacity-100"
          fill="none"
        >
          <defs>
            <linearGradient id="aboutWaveFillB" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.04" />
              <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.055" />
              <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.03" />
            </linearGradient>
            <linearGradient id="aboutWaveStrokeB" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.0" />
              <stop offset="35%" stopColor="#6366f1" stopOpacity="0.20" />
              <stop offset="72%" stopColor="#06b6d4" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <path
            d="M0,224 C290,264 510,144 790,196 C1070,248 1260,152 1440,196 L1440,320 L0,320 Z"
            fill="url(#aboutWaveFillB)"
          />
          <path
            d="M0,224 C290,264 510,144 790,196 C1070,248 1260,152 1440,196"
            stroke="url(#aboutWaveStrokeB)"
            strokeWidth="1.2"
          />
        </svg>

        <svg
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className="animate-about-wave-a absolute -bottom-4 -left-[8%] w-[116%] h-[160px] sm:h-[190px] opacity-60 dark:opacity-90"
          style={{ animationDuration: '24s', animationDirection: 'alternate-reverse' }}
          fill="none"
        >
          <defs>
            <linearGradient id="aboutWaveStrokeC" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.0" />
              <stop offset="40%" stopColor="#06b6d4" stopOpacity="0.18" />
              <stop offset="75%" stopColor="#3b82f6" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <path
            d="M0,256 C220,210 490,282 760,236 C1030,190 1240,258 1440,220"
            stroke="url(#aboutWaveStrokeC)"
            strokeWidth="1"
            strokeDasharray="6 8"
          />
        </svg>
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
