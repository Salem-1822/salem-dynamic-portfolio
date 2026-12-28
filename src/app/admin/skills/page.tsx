import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { getCurrentAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import SkillManager from './SkillManager'
import AdminPageHeader from '../_components/AdminPageHeader'
import { Cpu } from 'lucide-react'

async function SkillsLoader() {
  const admin = await getCurrentAdmin()
  if (!admin) {
    notFound()
  }

  const skills = await prisma.skill.findMany({
    orderBy: [{ category: 'asc' }, { displayOrder: 'asc' }],
  })

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Skills & Stack"
        description="Catalog, categorize, and organize your technical capabilities and proficiencies."
        icon={Cpu}
      />
      <SkillManager skills={skills} />
    </div>
  )
}

export default function SkillsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-slate-500">Loading skills catalog...</div>
      }
    >
      <SkillsLoader />
    </Suspense>
  )
}
