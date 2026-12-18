'use client'

import { useState } from 'react'
import Image from 'next/image'
import { motion, type MotionValue } from 'framer-motion'
import Tilt3DCard from './Tilt3DCard'

const CUTOUT_PORTRAIT_SRC = '/images/salem-cutout.webp'
const CUTOUT_INTRINSIC_WIDTH = 900
const CUTOUT_INTRINSIC_HEIGHT = 825

interface PortraitCutoutProps {
  alt: string
  fallbackSrc?: string | null
  maxTilt?: number
  showBadge?: boolean
  badgeOpacity?: MotionValue<number>
  idleFloat?: boolean
  priority?: boolean
  loading?: 'eager' | 'lazy'
  fetchPriority?: 'high' | 'low' | 'auto'
  sizes?: string
  className?: string
}

export default function PortraitCutout({
  alt,
  fallbackSrc,
  maxTilt = 8,
  showBadge = true,
  badgeOpacity,
  idleFloat = true,
  priority = false,
  loading,
  fetchPriority,
  sizes = '(max-width: 768px) 80vw, 455px',
  className = '',
}: PortraitCutoutProps) {
  const [src, setSrc] = useState(CUTOUT_PORTRAIT_SRC)

  const handleImageError = () => {
    const fallback = fallbackSrc || 'https://github.com/Salem-1822.png'
    if (src !== fallback) {
      setSrc(fallback)
    }
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-end ${className}`}
    >
      {/* Ambient blue/indigo/cyan rim light glow + faint architectural halo behind the cutout */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 top-8 bottom-4 rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.22)_0%,rgba(99,102,241,0.13)_45%,rgba(6,182,212,0.05)_65%,transparent_75%)] dark:bg-[radial-gradient(circle,rgba(59,130,246,0.34)_0%,rgba(99,102,241,0.20)_48%,transparent_75%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-14 bottom-6 rounded-full border border-white/70 dark:border-blue-400/15 bg-gradient-to-b from-blue-50/20 via-transparent to-transparent dark:from-blue-500/5"
      />

      {/* Subtle floating breathing motion */}
      <motion.div
        animate={idleFloat ? { y: [0, -7, 0] } : undefined}
        transition={
          idleFloat
            ? {
                duration: 4.6,
                repeat: Infinity,
                ease: 'easeInOut',
              }
            : undefined
        }
        className="relative w-full flex-1 min-h-0 flex items-end justify-center"
      >
        <Tilt3DCard
          maxTilt={maxTilt}
          perspective={1000}
          scale={1.02}
          glare
          glareMaxOpacity={0.28}
          className="relative w-full h-full flex flex-col items-center justify-end rounded-3xl"
        >
          {/* Lifelike cutout portrait with soft organic bottom fade mask (zero box/border) */}
          <div
            style={{
              maskImage:
                'linear-gradient(to bottom, black 74%, rgba(0,0,0,0.88) 88%, transparent 100%)',
              WebkitMaskImage:
                'linear-gradient(to bottom, black 74%, rgba(0,0,0,0.88) 88%, transparent 100%)',
            }}
            className="relative w-full h-full overflow-visible flex items-end justify-center"
          >
            <Image
              src={src}
              alt={alt}
              width={CUTOUT_INTRINSIC_WIDTH}
              height={CUTOUT_INTRINSIC_HEIGHT}
              sizes={sizes}
              // Next.js 16 preload replacement for deprecated priority prop
              preload={priority}
              loading={priority ? undefined : loading}
              fetchPriority={fetchPriority}
              unoptimized={src !== CUTOUT_PORTRAIT_SRC}
              onError={handleImageError}
              draggable={false}
              className="w-full h-full object-contain object-bottom drop-shadow-[0_18px_28px_rgba(15,23,42,0.16)] select-none"
            />
          </div>

          {/* Floating parallax corner badge (fades cleanly on scroll when leaving Hero) */}
          {showBadge && (
            <motion.div
              style={{
                transform: 'translateZ(26px)',
                opacity: badgeOpacity ?? 1,
              }}
              className="pointer-events-none absolute bottom-4 right-0 sm:-right-3 z-30 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-blue-200 dark:border-blue-500/30 bg-white/95 dark:bg-slate-900/90 backdrop-blur-md shadow-md text-[11px] font-mono font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap"
            >
              <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400 ring-2 ring-blue-100 dark:ring-blue-500/25" />
              <span>Full-Stack &amp; Security</span>
            </motion.div>
          )}
        </Tilt3DCard>
      </motion.div>

      {/* Studio ground contact shadow resting directly beneath the faded torso */}
      <motion.div
        aria-hidden="true"
        animate={
          idleFloat ? { scale: [1, 0.92, 1], opacity: [0.85, 0.65, 0.85] } : undefined
        }
        transition={
          idleFloat
            ? {
                duration: 4.6,
                repeat: Infinity,
                ease: 'easeInOut',
              }
            : undefined
        }
        className="pointer-events-none relative -mt-2 shrink-0 flex flex-col items-center"
      >
        <div className="w-48 sm:w-60 h-4 rounded-[100%] bg-slate-900/15 dark:bg-black/50 blur-md" />
        <div className="w-28 sm:w-36 h-2 -mt-3 rounded-[100%] bg-blue-950/20 dark:bg-blue-500/20 blur-xs" />
      </motion.div>
    </div>
  )
}
