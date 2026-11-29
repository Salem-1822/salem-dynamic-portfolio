import type { Profile } from '@prisma/client'
import { ArrowDownRight, Download, ExternalLink, Mail, MapPin } from 'lucide-react'
import { GitHubIcon, LinkedInIcon } from './SocialIcons'

interface HeroSectionProps {
  profile: Profile | null
  activeCv: {
    fileName: string
    fileUrl: string
  } | null
}

export default function HeroSection({ profile, activeCv }: HeroSectionProps) {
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
      className="relative scroll-mt-20 border-b border-white/10 overflow-hidden bg-black"
    >
      {/* Subtle monochrome dot-matrix grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#ffffff18_1px,transparent_1px)] [background-size:24px_24px] opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-black/30 to-black"
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
        <div className="flex flex-col-reverse lg:flex-row lg:items-center justify-between gap-12">
          <div className="max-w-2xl space-y-6">
            {/* Location & Availability Pill */}
            <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full border border-white/15 bg-zinc-950/90 text-xs font-mono text-zinc-300">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              <span>Available for Full-Stack & Security Roles</span>
              <span className="text-zinc-600">|</span>
              <span className="inline-flex items-center gap-1 text-zinc-400">
                <MapPin className="w-3 h-3" />
                {location}
              </span>
            </div>

            {/* Name & Headline */}
            <div className="space-y-3">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white">
                {fullName}
              </h1>
              <p className="text-lg sm:text-xl text-zinc-300 font-medium leading-snug">
                {headline}
              </p>
            </div>

            {/* Bio */}
            <p className="text-base text-zinc-400 leading-relaxed">{bio}</p>

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white text-black text-sm font-semibold hover:bg-zinc-200 transition-colors"
              >
                <span>View Projects</span>
                <ArrowDownRight className="w-4 h-4" />
              </a>

              {activeCv && (
                <>
                  <a
                    href="/api/cv/download"
                    download={activeCv.fileName}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-white/25 bg-black text-white text-sm font-medium hover:border-white hover:bg-white/5 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download CV</span>
                  </a>

                  <a
                    href={activeCv.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Open ${activeCv.fileName} in new tab`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-3 rounded-lg border border-white/10 text-zinc-400 text-xs font-mono hover:text-white hover:border-white/30 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Preview PDF</span>
                  </a>
                </>
              )}
            </div>

            {/* Social / Contact Links */}
            <div className="flex flex-wrap items-center gap-5 pt-4 border-t border-white/10 text-xs font-mono text-zinc-400">
              {profile?.githubUrl && (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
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
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <LinkedInIcon className="w-4 h-4" />
                  <span>LinkedIn</span>
                </a>
              )}

              <a
                href={`mailto:${email}`}
                className="inline-flex items-center gap-2 hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>{email}</span>
              </a>
            </div>
          </div>

          {/* Monochrome Framed Avatar */}
          {profile?.avatarUrl && (
            <div className="shrink-0 self-start lg:self-center">
              <div className="relative w-36 h-36 sm:w-48 sm:h-48 lg:w-64 lg:h-64 rounded-2xl border border-white/15 bg-zinc-950 p-1.5 shadow-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={profile.avatarUrl}
                  alt={fullName}
                  className="w-full h-full object-cover rounded-xl grayscale hover:grayscale-0 transition-all duration-500"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
