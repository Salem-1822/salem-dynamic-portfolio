import { Suspense } from 'react'
import { prisma } from '@/lib/prisma'
import IntroLoader from '@/components/public/IntroLoader'
import Navbar from '@/components/public/Navbar'
import HeroSkillsStage from '@/components/public/HeroSkillsStage'
import ProjectsShowcase from '@/components/public/ProjectsShowcase'
import ExperienceEducationTimeline from '@/components/public/ExperienceEducationTimeline'
import ContactSection from '@/components/public/ContactSection'
import GithubActivity from '@/components/sections/github-activity'
import Footer from '@/components/public/Footer'
import AiChatWidget from '@/components/public/AiChatWidget'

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
    <div className="relative min-h-screen overflow-x-clip flex flex-col bg-[#F8FAFC] dark:bg-[#090D16] text-slate-900 dark:text-slate-100 selection:bg-blue-600 selection:text-white transition-colors duration-300">
      {/* Persistent subtle engineering dot-grid canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-engineering-grid"
      />

      <Navbar fullName={fullName} activeCv={activeCv} />

      <main className="relative z-10 flex-1">
        <HeroSkillsStage profile={profile} activeCv={activeCv} skills={skills} />
        <div aria-hidden="true" className="section-divider" />
        <ProjectsShowcase projects={projects} />
        <div aria-hidden="true" className="section-divider" />
        <ExperienceEducationTimeline
          experiences={experiences}
          educations={educations}
        />
        <div aria-hidden="true" className="section-divider" />
        <ContactSection
          email={email}
          location={location}
          phone={profile?.phone}
          githubUrl={profile?.githubUrl}
          linkedinUrl={profile?.linkedinUrl}
        />
        <div aria-hidden="true" className="section-divider" />
        <GithubActivity account="Salem-1822" />
      </main>

      <div aria-hidden="true" className="relative z-10 section-divider" />
      <Footer
        fullName={fullName}
        location={location}
        email={email}
        githubUrl={profile?.githubUrl}
        linkedinUrl={profile?.linkedinUrl}
      />

      <AiChatWidget />
    </div>
  )
}

function PortfolioSkeleton() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#090D16] text-slate-900 dark:text-slate-100 animate-pulse">
      <div className="h-16 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-[#090D16]/85 px-6 flex items-center justify-between max-w-6xl mx-auto">
        <div className="h-6 w-36 rounded-md bg-slate-200/80 dark:bg-slate-800/80" />
        <div className="h-8 w-28 rounded-lg bg-slate-200/80 dark:bg-slate-800/80" />
      </div>
      <div className="max-w-6xl mx-auto px-6 py-24 space-y-6">
        <div className="h-7 w-64 rounded-full bg-slate-200/80 dark:bg-slate-800/80" />
        <div className="h-14 w-96 max-w-full rounded-lg bg-slate-200/80 dark:bg-slate-800/80" />
        <div className="h-6 w-80 max-w-full rounded-md bg-slate-200/70 dark:bg-slate-800/60" />
        <div className="h-24 w-full max-w-2xl rounded-xl bg-slate-200/60 dark:bg-slate-800/50" />
      </div>
    </div>
  )
}

export default function HomePage() {
  return (
    <IntroLoader>
      <Suspense fallback={<PortfolioSkeleton />}>
        <PortfolioContent />
      </Suspense>
    </IntroLoader>
  )
}
