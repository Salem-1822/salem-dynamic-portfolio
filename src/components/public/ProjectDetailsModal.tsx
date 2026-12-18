'use client'

import { useEffect, useRef, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import type { Project, ProjectSkill, Skill } from '@prisma/client'
import { AnimatePresence, motion } from 'framer-motion'
import { optimizeCloudinaryImageUrl } from '@/lib/cloudinary-url'
import {
  Calendar,
  ExternalLink,
  Layers,
  Star,
  Terminal,
  X,
} from 'lucide-react'
import { GitHubIcon } from './SocialIcons'

export type PublicProjectWithSkills = Project & {
  skills: (ProjectSkill & { skill: Skill })[]
}

export function formatProjectStatusLabel(status: Project['status']): string {
  switch (status) {
    case 'COMPLETED':
      return 'Completed'
    case 'IN_PROGRESS':
      return 'In Progress'
    case 'ARCHIVED':
      return 'Archived'
  }
}

function getStatusBadgeClasses(status: Project['status']): string {
  switch (status) {
    case 'COMPLETED':
      return 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
    case 'IN_PROGRESS':
      return 'bg-amber-50 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/30 text-amber-700 dark:text-amber-300'
    case 'ARCHIVED':
      return 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
  }
}

const emptySubscribe = () => () => {}
const getClientHydrated = () => true
const getServerHydrated = () => false

interface ProjectDetailsModalProps {
  project: PublicProjectWithSkills | null
  onClose: () => void
}

export default function ProjectDetailsModal({
  project,
  onClose,
}: ProjectDetailsModalProps) {
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    getClientHydrated,
    getServerHydrated
  )
  const closeButtonRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!project) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus()
    }, 20)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
      window.clearTimeout(focusTimer)
    }
  }, [project, onClose])

  if (!isHydrated) {
    return null
  }

  return createPortal(
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-details-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          onClick={onClose}
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-sm"
        >
          <motion.div
            key={project.id}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-2xl sm:max-w-3xl max-h-[88vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden"
          >
            {/* Header Media */}
            <div className="relative w-full h-56 sm:h-72 shrink-0 border-b border-slate-200/80 dark:border-slate-800 bg-gradient-to-br from-slate-100 to-slate-200/70 dark:from-slate-900 dark:to-slate-800 overflow-hidden flex items-center justify-center">
              {project.imageUrl ? (
                <Image
                  src={optimizeCloudinaryImageUrl(project.imageUrl, 800)}
                  alt={project.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 768px"
                  loading="lazy"
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-3 text-slate-500 dark:text-slate-400 px-6 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-center">
                    <Terminal className="w-7 h-7 text-blue-600 dark:text-blue-400" />
                  </div>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    /{project.slug}
                  </span>
                </div>
              )}

              {/* Close Button */}
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full border border-slate-200/90 dark:border-slate-700/80 bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800 backdrop-blur-md shadow-md flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
              {/* Metadata Badges + Title */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-medium border ${getStatusBadgeClasses(
                      project.status
                    )}`}
                  >
                    {formatProjectStatusLabel(project.status)}
                  </span>

                  {project.featured && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-blue-600 text-white shadow-xs">
                      <Star className="w-3 h-3 fill-white" />
                      Featured
                    </span>
                  )}

                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-slate-600 dark:text-slate-300">
                    <Calendar className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                    {new Date(project.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                    })}
                  </span>

                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    /{project.slug}
                  </span>
                </div>

                <h2
                  id="project-modal-title"
                  className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
                >
                  {project.title}
                </h2>
              </div>

              {/* Full Un-clamped Description */}
              <div className="space-y-2">
                <h3 className="text-xs font-mono font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                  Overview &amp; Highlights
                </h3>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {project.description}
                </p>
              </div>

              {/* Full Tech Stack */}
              {project.skills.length > 0 && (
                <div className="space-y-3 pt-1">
                  <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                    <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    <span>Tech Stack ({project.skills.length})</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {project.skills.map(({ skill }) => (
                      <span
                        key={skill.id}
                        className="px-3 py-1.5 rounded-lg text-xs font-mono font-medium bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-200"
                      >
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Action Footer */}
            <div className="shrink-0 px-6 sm:px-8 py-4 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {!project.liveUrl && !project.githubUrl
                  ? 'Private Repository'
                  : `Project // ${project.title}`}
              </span>

              <div className="flex flex-wrap items-center gap-3">
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:border-blue-500/40 hover:text-blue-600 dark:hover:text-blue-400 text-xs sm:text-sm font-medium shadow-xs transition-colors"
                  >
                    <GitHubIcon className="w-4 h-4" />
                    <span>Source Code (GitHub)</span>
                  </a>
                )}

                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Live Demo</span>
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
}
