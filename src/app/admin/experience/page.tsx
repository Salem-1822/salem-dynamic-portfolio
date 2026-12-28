import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { getCurrentAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import ExperienceManager from './ExperienceManager'
import AdminPageHeader from '../_components/AdminPageHeader'
import { Briefcase } from 'lucide-react'

async function ExperienceLoader() {
  const admin = await getCurrentAdmin()
  if (!admin) {
    notFound()
  }

  const [experiences, allSkills] = await Promise.all([
    prisma.experience.findMany({
      include: {
        skills: {
          include: {
            skill: true,
          },
        },
      },
      orderBy: [{ displayOrder: 'asc' }, { startDate: 'desc' }],
    }),
    prisma.skill.findMany({
      orderBy: { name: 'asc' },
    }),
  ])

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Experience"
        description="Manage career roles, client engagements, and associated technical competencies."
        icon={Briefcase}
      />
      <ExperienceManager experiences={experiences} allSkills={allSkills} />
    </div>
  )
}

export default function ExperiencePage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-slate-500">
          Loading professional experience records...
        </div>
      }
    >
      <ExperienceLoader />
    </Suspense>
  )
}
