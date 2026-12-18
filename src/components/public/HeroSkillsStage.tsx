'use client'

import { useEffect, useRef, useState } from 'react'
import type { Profile, Skill } from '@prisma/client'
import { MotionConfig, motion, useScroll, useSpring, useTransform } from 'framer-motion'
import HeroSection from './HeroSection'
import PortraitCutout from './PortraitCutout'
import SkillsMatrix from './SkillsMatrix'

interface HeroSkillsStageProps {
  profile: Profile | null
  activeCv: {
    fileName: string
    fileUrl: string
  } | null
  skills: Skill[]
}

export default function HeroSkillsStage({
  profile,
  activeCv,
  skills,
}: HeroSkillsStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null)
  const heroAnchorRef = useRef<HTMLDivElement | null>(null)
  const skillsAnchorRef = useRef<HTMLDivElement | null>(null)

  const [flightDelta, setFlightDelta] = useState<{ dx: number; dy: number }>({
    dx: 0,
    dy: 0,
  })

  useEffect(() => {
    const updateDelta = () => {
      const heroEl = heroAnchorRef.current
      const skillsEl = skillsAnchorRef.current
      if (!heroEl || !skillsEl) return

      const heroRect = heroEl.getBoundingClientRect()
      const skillsRect = skillsEl.getBoundingClientRect()
      if (heroRect.width === 0 || skillsRect.width === 0) return

      const heroCenterX = heroRect.left + heroRect.width / 2
      const heroCenterY = heroRect.top + heroRect.height / 2

      const skillsCenterX = skillsRect.left + skillsRect.width / 2
      const skillsCenterY = skillsRect.top + skillsRect.height / 2

      const nextDx = Math.round(skillsCenterX - heroCenterX)
      // Align cutout ground shadow squarely onto the pedestal floor lip
      const nextDy = Math.round(skillsCenterY - heroCenterY - 9)

      setFlightDelta((prev) =>
        prev.dx === nextDx && prev.dy === nextDy
          ? prev
          : { dx: nextDx, dy: nextDy }
      )
    }

    const rafId = window.requestAnimationFrame(updateDelta)

    const observer = new ResizeObserver(() => {
      window.requestAnimationFrame(updateDelta)
    })
    if (stageRef.current) observer.observe(stageRef.current)
    if (heroAnchorRef.current) observer.observe(heroAnchorRef.current)
    if (skillsAnchorRef.current) observer.observe(skillsAnchorRef.current)

    window.addEventListener('resize', updateDelta)
    document.fonts?.ready.then(updateDelta).catch(() => {})

    return () => {
      window.cancelAnimationFrame(rafId)
      observer.disconnect()
      window.removeEventListener('resize', updateDelta)
    }
  }, [])

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start 64px', 'end end'],
  })

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    mass: 0.6,
  })

  const { dx, dy } = flightDelta

  // Smooth curved 3D trajectory from Hero right side into centered Skills Orbital Hub
  const portraitX = useTransform(
    smoothProgress,
    [0, 0.1, 0.28, 0.44, 0.56, 1],
    [0, dx * 0.1, dx * 0.58, dx * 0.92, dx, dx]
  )
  const portraitY = useTransform(
    smoothProgress,
    [0, 0.1, 0.28, 0.44, 0.56, 1],
    [0, dy * 0.04, dy * 0.34, dy * 0.78, dy, dy]
  )
  const portraitScale = useTransform(
    smoothProgress,
    [0, 0.12, 0.32, 0.56, 1],
    [1, 1.04, 0.92, 0.84, 0.84]
  )
  const portraitRotateY = useTransform(
    smoothProgress,
    [0, 0.16, 0.36, 0.56, 1],
    [0, -10, 14, 0, 0]
  )
  const portraitRotateX = useTransform(
    smoothProgress,
    [0, 0.18, 0.42, 0.56, 1],
    [0, 4, -3, 0, 0]
  )

  const heroBadgeOpacity = useTransform(smoothProgress, [0, 0.18, 0.3], [1, 0.35, 0])
  const pedestalOpacity = useTransform(smoothProgress, [0.38, 0.56], [0, 1])
  const pedestalScale = useTransform(smoothProgress, [0.38, 0.56], [0.85, 1])

  const fullName = profile?.fullName || 'Salem Zaafrou'

  const desktopPortrait = (
    <motion.div
      style={{
        x: portraitX,
        y: portraitY,
        scale: portraitScale,
        rotateY: portraitRotateY,
        rotateX: portraitRotateX,
        transformPerspective: 1200,
        willChange: 'transform',
      }}
      className="relative z-30 w-[350px] h-[430px]"
    >
      <PortraitCutout
        alt={fullName}
        fallbackSrc={profile?.avatarUrl}
        maxTilt={8}
        showBadge
        badgeOpacity={heroBadgeOpacity}
        idleFloat
        priority
        sizes="(min-width: 1024px) 350px, (min-width: 640px) 300px, 260px"
        className="w-full h-full"
      />
    </motion.div>
  )

  return (
    <MotionConfig reducedMotion="user">
      <div ref={stageRef} className="relative overflow-x-clip">
        <HeroSection
          profile={profile}
          activeCv={activeCv}
          heroAnchorRef={heroAnchorRef}
          desktopPortrait={desktopPortrait}
        />

        <SkillsMatrix
          skills={skills}
          skillsAnchorRef={skillsAnchorRef}
          pedestalOpacity={pedestalOpacity}
          pedestalScale={pedestalScale}
          portraitAlt={fullName}
          portraitFallbackSrc={profile?.avatarUrl}
        />
      </div>
    </MotionConfig>
  )
}
