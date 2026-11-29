import { Suspense } from 'react'
import { prisma } from '@/lib/prisma'
import Navbar from '@/components/public/Navbar'
import HeroSection from '@/components/public/HeroSection'
import SkillsMatrix from '@/components/public/SkillsMatrix'
import ProjectsShowcase from '@/components/public/ProjectsShowcase'
import ExperienceEducationTimeline from '@/components/public/ExperienceEducationTimeline'
import ContactSection from '@/components/public/ContactSection'
import Footer from '@/components/public/Footer'

async function PortfolioContent() {
  const [profile, skills, projects, experiences, educations, activeCv] =
    await Promise.all([
      prisma.profile.findFirst(),
      prisma.skill.findMany({
        orderBy: [
          { category: 'asc' },
          { displayOrder: 'asc' },
          { name: 'asc' },
        ],
      }),
      prisma.project.findMany({
        orderBy: [
          { featured: 'desc' },
          { displayOrder: 'asc' },
          { createdAt: 'desc' },
        ],
        include: {
          skills: {
            include: {
              skill: true,
            },
          },
        },
      }),
      prisma.experience.findMany({
        orderBy: [{ displayOrder: 'asc' }, { startDate: 'desc' }],
        include: {
          skills: {
            include: {
              skill: true,
            },
          },
        },
      }),
      prisma.education.findMany({
        orderBy: [{ displayOrder: 'asc' }, { startDate: 'desc' }],
      }),
      prisma.cV.findFirst({
        where: { isActive: true },
        orderBy: { uploadedAt: 'desc' },
        select: {
          fileName: true,
          fileUrl: true,
        },
      }),
    ])

  const fullName = profile?.fullName || 'Salem Zaafrou'
  const location = profile?.location || 'Marrakech, Morocco'
  const email = profile?.email || 'salemzaafrou@gmail.com'

  return (
    <div className="min-h-screen flex flex-col bg-black text-zinc-100 selection:bg-white selection:text-black">
      <Navbar fullName={fullName} activeCv={activeCv} />

      <main className="flex-1">
        <HeroSection profile={profile} activeCv={activeCv} />
        <SkillsMatrix skills={skills} />
        <ProjectsShowcase projects={projects} />
        <ExperienceEducationTimeline
          experiences={experiences}
          educations={educations}
        />
        <ContactSection
          email={email}
          location={location}
          phone={profile?.phone}
          githubUrl={profile?.githubUrl}
          linkedinUrl={profile?.linkedinUrl}
        />
      </main>

      <Footer
        fullName={fullName}
        location={location}
        email={email}
        githubUrl={profile?.githubUrl}
        linkedinUrl={profile?.linkedinUrl}
      />
    </div>
  )
}

function PortfolioSkeleton() {
  return (
    <div className="min-h-screen bg-black text-zinc-100 animate-pulse">
      <div className="h-16 border-b border-white/10 px-6 flex items-center justify-between max-w-6xl mx-auto">
        <div className="h-6 w-36 rounded bg-zinc-900" />
        <div className="h-8 w-28 rounded bg-zinc-900" />
      </div>
      <div className="max-w-6xl mx-auto px-6 py-24 space-y-6">
        <div className="h-6 w-64 rounded-full bg-zinc-900" />
        <div className="h-14 w-96 max-w-full rounded bg-zinc-900" />
        <div className="h-6 w-80 max-w-full rounded bg-zinc-900" />
        <div className="h-24 w-full max-w-2xl rounded bg-zinc-900/70" />
      </div>
    </div>
  )
}

export default function HomePage() {
  return (
    <Suspense fallback={<PortfolioSkeleton />}>
      <PortfolioContent />
    </Suspense>
  )
}
