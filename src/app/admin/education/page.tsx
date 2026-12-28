import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { getCurrentAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import EducationManager from './EducationManager'
import AdminPageHeader from '../_components/AdminPageHeader'
import { GraduationCap } from 'lucide-react'

async function EducationLoader() {
  const admin = await getCurrentAdmin()
  if (!admin) {
    notFound()
  }

  const educations = await prisma.education.findMany({
    orderBy: [{ displayOrder: 'asc' }, { startDate: 'desc' }],
  })

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Education"
        description="Manage academic qualifications, degrees, and specialized training milestones."
        icon={GraduationCap}
      />
      <EducationManager educations={educations} />
    </div>
  )
}

export default function EducationPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-slate-500">Loading education milestones...</div>
      }
    >
      <EducationLoader />
    </Suspense>
  )
}
