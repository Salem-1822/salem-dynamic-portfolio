'use client'

import { useState } from 'react'
import type { Project, ProjectSkill, Skill } from '@prisma/client'
import { ExternalLink, Star, Terminal } from 'lucide-react'
import { GitHubIcon } from './SocialIcons'

export type PublicProjectWithSkills = Project & {
  skills: (ProjectSkill & { skill: Skill })[]
}

interface ProjectsShowcaseProps {
  projects: PublicProjectWithSkills[]
}

type ProjectFilter = 'ALL' | 'FEATURED' | 'COMPLETED' | 'IN_PROGRESS'

function formatStatusLabel(status: Project['status']): string {
  switch (status) {
    case 'COMPLETED':
      return 'Completed'
    case 'IN_PROGRESS':
      return 'In Progress'
    case 'ARCHIVED':
      return 'Archived'
  }
}

export default function ProjectsShowcase({ projects }: ProjectsShowcaseProps) {
  const [filter, setFilter] = useState<ProjectFilter>('ALL')

  const counts = {
    ALL: projects.length,
    FEATURED: projects.filter((p) => p.featured).length,
    COMPLETED: projects.filter((p) => p.status === 'COMPLETED').length,
    IN_PROGRESS: projects.filter((p) => p.status === 'IN_PROGRESS').length,
  }

  const filtered = projects.filter((project) => {
    if (filter === 'FEATURED') return project.featured
    if (filter === 'COMPLETED') return project.status === 'COMPLETED'
    if (filter === 'IN_PROGRESS') return project.status === 'IN_PROGRESS'
    return true
  })

  const tabs: { key: ProjectFilter; label: string }[] = [
    { key: 'ALL', label: `All (${counts.ALL})` },
    { key: 'FEATURED', label: `Featured (${counts.FEATURED})` },
    { key: 'COMPLETED', label: `Completed (${counts.COMPLETED})` },
    { key: 'IN_PROGRESS', label: `In Progress (${counts.IN_PROGRESS})` },
  ]

  return (
    <section
      id="projects"
      className="scroll-mt-20 py-20 border-b border-white/10 bg-zinc-950/50"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs font-mono uppercase tracking-widest text-zinc-500">
              02 // Selected Work
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Featured &amp; All Projects
            </h2>
          </div>

          {/* Interactive Filter Tabs */}
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`px-3.5 py-2 rounded-lg text-xs font-mono transition-colors cursor-pointer border ${
                  filter === tab.key
                    ? 'bg-white text-black border-white font-semibold'
                    : 'bg-black text-zinc-400 border-white/15 hover:text-white hover:border-white/30'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-black p-12 text-center text-sm text-zinc-500">
            No projects match this filter yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((project) => (
              <article
                key={project.id}
                className="group rounded-2xl border border-white/10 bg-black overflow-hidden flex flex-col justify-between hover:border-white/30 transition-colors"
              >
                <div>
                  {/* Cover Image or Monochrome Code Placeholder */}
                  <div className="relative h-52 border-b border-white/10 bg-zinc-950 overflow-hidden flex items-center justify-center">
                    {project.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={project.imageUrl}
                        alt={project.title}
                        className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-[1.02] transition-all duration-500"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-zinc-600 px-6 text-center">
                        <Terminal className="w-8 h-8 text-zinc-500" />
                        <span className="font-mono text-xs text-zinc-500">
                          /{project.slug}
                        </span>
                      </div>
                    )}

                    {/* Top Badges */}
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-black/85 border border-white/15 text-zinc-200 backdrop-blur-sm">
                        {formatStatusLabel(project.status)}
                      </span>

                      {project.featured && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-white text-black">
                          <Star className="w-3 h-3 fill-black" />
                          Featured
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-6 space-y-4">
                    <div>
                      <h3 className="text-xl font-semibold text-white tracking-tight">
                        {project.title}
                      </h3>
                      <p className="text-xs font-mono text-zinc-500 mt-0.5">
                        /{project.slug}
                      </p>
                    </div>

                    <p className="text-sm text-zinc-400 leading-relaxed">
                      {project.description}
                    </p>

                    {project.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {project.skills.map(({ skill }) => (
                          <span
                            key={skill.id}
                            className="px-2.5 py-1 rounded-md text-[11px] font-mono bg-white/5 border border-white/10 text-zinc-300"
                          >
                            {skill.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Links Footer */}
                <div className="px-6 py-4 border-t border-white/10 bg-zinc-950/60 flex items-center justify-between gap-4 text-xs font-mono">
                  <div className="flex items-center gap-4">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-white hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Live Demo</span>
                      </a>
                    )}

                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-white transition-colors"
                      >
                        <GitHubIcon className="w-3.5 h-3.5" />
                        <span>GitHub Source</span>
                      </a>
                    )}

                    {!project.liveUrl && !project.githubUrl && (
                      <span className="text-zinc-600">Private Repository</span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
