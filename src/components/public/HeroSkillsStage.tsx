'use client'

import type { Profile, Skill } from '@prisma/client'
import { MotionConfig } from 'framer-motion'
import HeroSection from './HeroSection'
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
  const fullName = profile?.fullName || 'Salem Zaafrou'

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative overflow-x-clip">
        <HeroSection profile={profile} activeCv={activeCv} />

        <SkillsMatrix
          skills={skills}
          portraitAlt={fullName}
          portraitFallbackSrc={profile?.avatarUrl}
        />
      </div>
    </MotionConfig>
  )
}
