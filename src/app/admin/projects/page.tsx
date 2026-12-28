import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { getCurrentAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import ProjectManager from './ProjectManager'
import AdminPageHeader from '../_components/AdminPageHeader'
import { FolderGit2 } from 'lucide-react'

async function ProjectsLoader() {
  const admin = await getCurrentAdmin()
  if (!admin) {
    notFound()
  }

  const [projects, allSkills] = await Promise.all([
    prisma.project.findMany({
      include: {
        skills: {
          include: {
            skill: true,
          },
        },
      },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
    }),
    prisma.skill.findMany({
      orderBy: { name: 'asc' },
    }),
  ])

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Projects"
        description="Curate portfolio projects, Cloudinary cover artwork, live links, and tech stacks."
        icon={FolderGit2}
      />
      <ProjectManager projects={projects} allSkills={allSkills} />
    </div>
  )
}

export default function ProjectsAdminPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-slate-500">Loading project catalog...</div>
      }
    >
      <ProjectsLoader />
    </Suspense>
  )
}
