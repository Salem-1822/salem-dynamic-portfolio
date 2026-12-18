'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ExternalLink, Eye, Layers, Star, Terminal } from 'lucide-react'
import { optimizeCloudinaryImageUrl } from '@/lib/cloudinary-url'
import ProjectDetailsModal, {
  formatProjectStatusLabel,
  type PublicProjectWithSkills,
} from './ProjectDetailsModal'
import { GitHubIcon } from './SocialIcons'
import Tilt3DCard from './Tilt3DCard'

export type { PublicProjectWithSkills }

interface ProjectsShowcaseProps {
  projects: PublicProjectWithSkills[]
}

type ProjectFilter = 'ALL' | 'FEATURED' | 'COMPLETED' | 'IN_PROGRESS'

export default function ProjectsShowcase({ projects }: ProjectsShowcaseProps) {
  const [filter, setFilter] = useState<ProjectFilter>('ALL')
  const [selectedProject, setSelectedProject] =
    useState<PublicProjectWithSkills | null>(null)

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
      className="scroll-mt-20 py-20 sm:py-24 bg-transparent transition-colors duration-300"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400">
              02 // Selected Work
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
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
                className={`px-3.5 py-2 rounded-lg text-xs font-mono transition-all cursor-pointer border shadow-xs ${
                  filter === tab.key
                    ? 'bg-blue-600 dark:bg-blue-600 text-white border-blue-600 font-semibold shadow-sm'
                    : 'bg-white/80 dark:bg-slate-900/75 backdrop-blur-md text-slate-600 dark:text-slate-300 border-slate-200/90 dark:border-slate-800/90 hover:text-slate-900 dark:hover:text-white hover:border-blue-500/40 dark:hover:border-blue-500/40'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="glass-surface rounded-2xl p-12 text-center text-sm text-slate-500 dark:text-slate-400">
            No projects match this filter yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((project) => (
              <Tilt3DCard
                key={project.id}
                maxTilt={5}
                perspective={1200}
                scale={1}
                glare
                glareMaxOpacity={0.35}
                className="group h-full rounded-2xl"
              >
                <article
                  style={{ transformStyle: 'preserve-3d' }}
                  className="glass-card h-full rounded-2xl flex flex-col justify-between"
                >
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedProject(project)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        setSelectedProject(project)
                      }
                    }}
                    aria-label={`View full details for ${project.title}`}
                    style={{ transformStyle: 'preserve-3d' }}
                    className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 rounded-t-[15px]"
                  >
                    {/* Cover Image or Code Placeholder */}
                    <div
                      style={{ transformStyle: 'preserve-3d' }}
                      className="relative h-52 border-b border-slate-200/70 dark:border-slate-800/80 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 rounded-t-[15px] flex items-center justify-center"
                    >
                      <div className="absolute inset-0 rounded-t-[15px] overflow-hidden flex items-center justify-center">
                        {project.imageUrl ? (
                          <Image
                            src={optimizeCloudinaryImageUrl(project.imageUrl, 800)}
                            alt={project.title}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 560px"
                            loading="lazy"
                            unoptimized
                            className="object-cover group-hover:scale-[1.02] transition-transform duration-500"
                          />
                        ) : (
                          <div className="flex flex-col items-center gap-2 text-slate-500 dark:text-slate-400 px-6 text-center">
                            <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 shadow-xs flex items-center justify-center">
                              <Terminal className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            </div>
                            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                              /{project.slug}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Top Glass Status & Stack Metric Pills elevated with 3D parallax */}
                      <div
                        style={{ transform: 'translateZ(18px)' }}
                        className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-medium bg-white/85 dark:bg-slate-900/85 border border-white/75 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 backdrop-blur-md shadow-xs">
                            {formatProjectStatusLabel(project.status)}
                          </span>

                          {project.featured && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-blue-600/95 backdrop-blur-md text-white shadow-sm">
                              <Star className="w-3 h-3 fill-white" />
                              Featured
                            </span>
                          )}
                        </div>

                        {project.skills.length > 0 && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-medium bg-white/85 dark:bg-slate-900/85 border border-white/75 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 backdrop-blur-md shadow-xs">
                            <Layers className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                            <span>{project.skills.length} Stack</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Body */}
                    <div className="p-6 space-y-4">
                      <div>
                        <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {project.title}
                        </h3>
                        <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                          /{project.slug}
                        </p>
                      </div>

                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                        {project.description}
                      </p>

                      {project.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {project.skills.map(({ skill }) => (
                            <span
                              key={skill.id}
                              className="px-2.5 py-1 rounded-md text-[11px] font-mono font-medium bg-slate-100/90 dark:bg-slate-800/85 border border-slate-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-300"
                            >
                              {skill.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Links & View Details Footer */}
                  <div className="relative z-30 px-6 py-3.5 border-t border-slate-200/70 dark:border-slate-800/80 bg-slate-50/75 dark:bg-slate-900/60 rounded-b-[15px] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
                    <div className="flex flex-wrap items-center gap-4">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline"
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
                          className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                        >
                          <GitHubIcon className="w-3.5 h-3.5" />
                          <span>GitHub Source</span>
                        </a>
                      )}

                      {!project.liveUrl && !project.githubUrl && (
                        <span className="text-slate-400 dark:text-slate-500">
                          Private Repository
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      aria-label={`View details for ${project.title}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200/90 dark:border-slate-700/80 bg-white/90 dark:bg-slate-800/85 backdrop-blur-md text-slate-700 dark:text-slate-200 hover:border-blue-500/50 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50/70 dark:hover:bg-blue-950/50 shadow-xs transition-all cursor-pointer shrink-0"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Details</span>
                    </button>
                  </div>
                </article>
              </Tilt3DCard>
            ))}
          </div>
        )}
      </div>

      <ProjectDetailsModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  )
}
