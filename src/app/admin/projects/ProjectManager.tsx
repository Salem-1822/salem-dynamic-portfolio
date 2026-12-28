'use client'

import { useState } from 'react'
import {
  createProjectAction,
  updateProjectAction,
  deleteProjectAction,
  type ProjectActionResult,
} from './actions'
import FeedbackBanner from '../_components/FeedbackBanner'
import FileDropzone from '../_components/FileDropzone'
import { useAdminAction } from '../_components/useAdminAction'
import { ui } from '../_components/uiClasses'
import {
  Plus,
  Trash2,
  Edit2,
  X,
  Loader2,
  FolderGit2,
  ExternalLink,
  GitBranch,
  Star,
  Tag,
  Image as ImageIcon,
} from 'lucide-react'
import { Project, ProjectSkill, ProjectStatus, Skill } from '@prisma/client'

type ProjectWithSkills = Project & {
  skills: (ProjectSkill & { skill: Skill })[]
}

interface ProjectManagerProps {
  projects: ProjectWithSkills[]
  allSkills: Skill[]
}

const STATUSES: ProjectStatus[] = ['COMPLETED', 'IN_PROGRESS', 'ARCHIVED']

function statusLabel(status: ProjectStatus): string {
  switch (status) {
    case 'COMPLETED':
      return 'Completed'
    case 'IN_PROGRESS':
      return 'In Progress'
    case 'ARCHIVED':
      return 'Archived'
  }
}

function statusBadgeClass(status: ProjectStatus): string {
  switch (status) {
    case 'COMPLETED':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
    case 'IN_PROGRESS':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/30'
    case 'ARCHIVED':
      return 'bg-slate-900/90 text-slate-400 border-slate-700/80'
  }
}

function slugifyClient(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export default function ProjectManager({
  projects,
  allSkills,
}: ProjectManagerProps) {
  const [mode, setMode] = useState<'idle' | 'create' | 'edit'>('idle')
  const [editingItem, setEditingItem] = useState<ProjectWithSkills | null>(null)
  const [statusFilter, setStatusFilter] = useState<string>('ALL')

  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false)
  const [description, setDescription] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [githubUrl, setGithubUrl] = useState('')
  const [liveUrl, setLiveUrl] = useState('')
  const [featured, setFeatured] = useState(false)
  const [status, setStatus] = useState<ProjectStatus>('COMPLETED')
  const [displayOrder, setDisplayOrder] = useState(0)
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([])
  const [dropzoneError, setDropzoneError] = useState<string | null>(null)
  const [dropzoneKey, setDropzoneKey] = useState(0)

  const [banner, setBanner] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  const handleFeedback = (res: ProjectActionResult, closeOnSuccess: boolean) => {
    if (res.success && res.message) {
      setBanner({ type: 'success', text: res.message })
      if (closeOnSuccess) {
        setMode('idle')
        setEditingItem(null)
        setDropzoneKey((k) => k + 1)
      }
    } else if (!res.success && res.error) {
      setBanner({ type: 'error', text: res.error })
    }
  }

  const [, createAction, isCreatePending] = useAdminAction(
    createProjectAction,
    (res) => handleFeedback(res, true)
  )
  const [, updateAction, isUpdatePending] = useAdminAction(
    updateProjectAction,
    (res) => handleFeedback(res, true)
  )
  const [, deleteAction, isDeletePending] = useAdminAction(
    deleteProjectAction,
    (res) => handleFeedback(res, false)
  )

  const openCreateForm = () => {
    if (mode === 'create') {
      setMode('idle')
      return
    }
    setBanner(null)
    setDropzoneError(null)
    setEditingItem(null)
    setTitle('')
    setSlug('')
    setSlugManuallyEdited(false)
    setDescription('')
    setImageUrl('')
    setGithubUrl('')
    setLiveUrl('')
    setFeatured(false)
    setStatus('COMPLETED')
    setDisplayOrder(0)
    setSelectedSkillIds([])
    setDropzoneKey((k) => k + 1)
    setMode('create')
  }

  const openEditForm = (project: ProjectWithSkills) => {
    setBanner(null)
    setDropzoneError(null)
    setEditingItem(project)
    setTitle(project.title)
    setSlug(project.slug)
    setSlugManuallyEdited(true)
    setDescription(project.description)
    setImageUrl(project.imageUrl || '')
    setGithubUrl(project.githubUrl || '')
    setLiveUrl(project.liveUrl || '')
    setFeatured(project.featured)
    setStatus(project.status)
    setDisplayOrder(project.displayOrder)
    setSelectedSkillIds(project.skills.map((s) => s.skillId))
    setDropzoneKey((k) => k + 1)
    setMode('edit')
  }

  const handleTitleChange = (val: string) => {
    setTitle(val)
    if (!slugManuallyEdited) {
      setSlug(slugifyClient(val))
    }
  }

  const handleSlugChange = (val: string) => {
    setSlugManuallyEdited(true)
    setSlug(val)
  }

  const toggleSkill = (id: string) => {
    setSelectedSkillIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const filteredProjects =
    statusFilter === 'ALL'
      ? projects
      : projects.filter((p) => p.status === statusFilter)

  const isPending = isCreatePending || isUpdatePending

  return (
    <div className="space-y-6">
      {banner && (
        <FeedbackBanner
          type={banner.type}
          message={banner.text}
          onDismiss={() => setBanner(null)}
        />
      )}

      {/* Filter Bar + CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setStatusFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer border ${
              statusFilter === 'ALL'
                ? 'bg-blue-600 text-white border-blue-500'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-800/70'
            }`}
          >
            All ({projects.length})
          </button>
          {STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer border ${
                statusFilter === st
                  ? 'bg-blue-600 text-white border-blue-500'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-800/70'
              }`}
            >
              {statusLabel(st)} ({projects.filter((p) => p.status === st).length})
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className={mode === 'create' ? ui.secondaryBtn : ui.primaryBtn}
        >
          {mode === 'create' ? (
            <>
              <X className="w-4 h-4" />
              <span>Cancel</span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              <span>Add Project</span>
            </>
          )}
        </button>
      </div>

      {/* Create / Edit Form Card */}
      {mode !== 'idle' && (
        <div
          className={`${ui.card} p-6 space-y-5 ${
            mode === 'edit' ? 'border-blue-500/30' : ''
          }`}
        >
          <div className="flex justify-between items-center pb-3 border-b border-slate-800/80">
            <h2 className="text-sm font-semibold text-slate-100">
              {mode === 'create' ? (
                'Create New Project'
              ) : (
                <>
                  Edit Project:{' '}
                  <span className="text-blue-400">{editingItem?.title}</span>
                </>
              )}
            </h2>
            <button
              type="button"
              onClick={() => {
                setMode('idle')
                setEditingItem(null)
              }}
              className="p-1 rounded-lg text-slate-500 hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form
            key={`${mode}-${editingItem?.id ?? 'new'}`}
            action={mode === 'create' ? createAction : updateAction}
            className="grid grid-cols-1 md:grid-cols-2 gap-5"
          >
            {mode === 'edit' && editingItem && (
              <input type="hidden" name="id" value={editingItem.id} />
            )}

            <div>
              <label className={ui.label}>Project Title *</label>
              <input
                name="title"
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. HotelBooking Platform"
                disabled={isPending}
                className={ui.input}
              />
            </div>

            <div>
              <label className={ui.label}>
                URL Slug *{' '}
                <span className="text-slate-500 font-normal">
                  (auto-slugified, editable)
                </span>
              </label>
              <input
                name="slug"
                type="text"
                required
                value={slug}
                onChange={(e) => handleSlugChange(e.target.value)}
                placeholder="hotelbooking-platform"
                disabled={isPending}
                className={`${ui.input} font-mono text-xs`}
              />
            </div>

            <div>
              <label className={ui.label}>Status *</label>
              <select
                name="status"
                required
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                disabled={isPending}
                className={ui.select}
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {statusLabel(st)} ({st})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={ui.label}>Display Order</label>
              <input
                name="displayOrder"
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value) || 0)}
                disabled={isPending}
                className={ui.input}
              />
            </div>

            <div>
              <label className={ui.label}>GitHub Repository URL</label>
              <input
                name="githubUrl"
                type="text"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/Salem-1822/..."
                disabled={isPending}
                className={`${ui.input} font-mono text-xs`}
              />
            </div>

            <div>
              <label className={ui.label}>Live Deployment URL</label>
              <input
                name="liveUrl"
                type="text"
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                placeholder="https://example.com"
                disabled={isPending}
                className={`${ui.input} font-mono text-xs`}
              />
            </div>

            {/* Cover Image Dropzone + Direct URL */}
            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-5 p-4 rounded-xl bg-slate-950/60 border border-slate-800/80">
              <FileDropzone
                key={dropzoneKey}
                name="coverImage"
                mode="image"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                maxBytes={5 * 1024 * 1024}
                disabled={isPending}
                label="Upload Cover Image (Cloudinary)"
                hint="JPEG, PNG, WebP, GIF, or AVIF up to 5MB"
                onValidationError={setDropzoneError}
              />

              <div className="space-y-3">
                <div>
                  <label className={ui.label}>Or Direct Cover Image URL</label>
                  <input
                    name="imageUrl"
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    disabled={isPending}
                    className={`${ui.input} font-mono text-xs`}
                  />
                  <p className="text-[11px] text-slate-500 mt-1.5">
                    Uploading a file takes priority over the URL field.
                  </p>
                </div>

                {imageUrl && (
                  <div className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imageUrl}
                      alt="Current cover preview"
                      className="w-12 h-12 rounded-md object-cover border border-slate-700 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-slate-300">
                        Current Cover URL
                      </p>
                      <p className="text-[11px] font-mono text-slate-500 truncate">
                        {imageUrl}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="md:col-span-2 flex items-center gap-2.5">
              <input
                id="projectFeatured"
                name="featured"
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                disabled={isPending}
                className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-blue-600 focus:ring-blue-500/30"
              />
              <label
                htmlFor="projectFeatured"
                className="text-sm text-slate-300 select-none cursor-pointer"
              >
                Featured project (highlighted on public portfolio homepage)
              </label>
            </div>

            <div className="md:col-span-2">
              <label className={ui.label}>Description *</label>
              <textarea
                name="description"
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Architecture overview, key capabilities, and security design..."
                disabled={isPending}
                className={ui.textarea}
              />
            </div>

            {/* Multi-Select Skills */}
            <div className="md:col-span-2 border-t border-slate-800/80 pt-4">
              <label className={ui.label}>
                Linked Technical Stack ({selectedSkillIds.length} selected)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-48 overflow-y-auto p-3 rounded-lg bg-slate-950/60 border border-slate-800/80">
                {allSkills.map((skill) => {
                  const isSelected = selectedSkillIds.includes(skill.id)
                  return (
                    <label
                      key={skill.id}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors select-none text-xs border ${
                        isSelected
                          ? 'bg-blue-500/15 border-blue-500/40 text-blue-300 font-medium'
                          : 'bg-slate-900/60 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                      }`}
                    >
                      <input
                        type="checkbox"
                        name="skillIds"
                        value={skill.id}
                        checked={isSelected}
                        onChange={() => toggleSkill(skill.id)}
                        className="rounded border-slate-700 bg-slate-900 text-blue-600 focus:ring-blue-500/30"
                      />
                      <span className="truncate">{skill.name}</span>
                    </label>
                  )
                })}
              </div>
            </div>

            <div className="md:col-span-2 flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setMode('idle')
                  setEditingItem(null)
                }}
                className={ui.secondaryBtn}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isPending || !!dropzoneError}
                className={ui.primaryBtn}
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving Project...</span>
                  </>
                ) : mode === 'create' ? (
                  'Create Project'
                ) : (
                  'Save Changes'
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Projects Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filteredProjects.length === 0 ? (
          <div
            className={`${ui.card} col-span-full p-12 text-center text-sm text-slate-500`}
          >
            No projects found matching this filter.
          </div>
        ) : (
          filteredProjects.map((project) => (
            <div
              key={project.id}
              className={`${ui.card} overflow-hidden flex flex-col justify-between hover:border-slate-700/80 transition-colors`}
            >
              <div>
                <div className="relative h-44 bg-slate-950 border-b border-slate-800/80 overflow-hidden flex items-center justify-center">
                  {project.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={project.imageUrl}
                      alt={project.title}
                      className="w-full h-full object-cover opacity-90"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-slate-600">
                      <ImageIcon className="w-7 h-7" />
                      <span className="text-xs font-medium">No Cover Image</span>
                    </div>
                  )}

                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium border backdrop-blur-md ${statusBadgeClass(
                        project.status
                      )}`}
                    >
                      {statusLabel(project.status)}
                    </span>
                    {project.featured && (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-blue-600/90 text-white border border-blue-400/30 backdrop-blur-md inline-flex items-center gap-1">
                        <Star className="w-3 h-3 fill-white" />
                        Featured
                      </span>
                    )}
                  </div>

                  <div className="absolute top-3 right-3 flex items-center gap-1 bg-slate-950/85 backdrop-blur-md p-1 rounded-lg border border-slate-800">
                    <button
                      type="button"
                      onClick={() => openEditForm(project)}
                      className={ui.editIconBtn}
                      title="Edit project"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    <form action={deleteAction}>
                      <input type="hidden" name="id" value={project.id} />
                      <button
                        type="submit"
                        disabled={isDeletePending}
                        className={ui.dangerIconBtn}
                        title="Delete project"
                        onClick={(e) => {
                          if (!confirm(`Delete project "${project.title}"?`)) {
                            e.preventDefault()
                          }
                        }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <FolderGit2 className="w-4 h-4 text-blue-400 shrink-0" />
                      <h3 className="font-semibold text-slate-100 text-base truncate">
                        {project.title}
                      </h3>
                    </div>
                    <p className="text-xs font-mono text-slate-500 mt-0.5">
                      /{project.slug}
                    </p>
                  </div>

                  <p className="text-slate-300 text-sm leading-relaxed line-clamp-3">
                    {project.description}
                  </p>

                  {project.skills.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <Tag className="w-3.5 h-3.5 text-slate-500 mr-0.5" />
                      {project.skills.map(({ skill }) => (
                        <span
                          key={skill.id}
                          className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-slate-900 border border-slate-800 text-slate-300"
                        >
                          {skill.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-slate-800/80 bg-slate-950/40 flex items-center justify-between text-xs text-slate-400">
                <div className="flex items-center gap-4">
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-blue-400 transition-colors"
                    >
                      <GitBranch className="w-3.5 h-3.5" />
                      <span>Source</span>
                    </a>
                  )}
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-blue-400 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Live Demo</span>
                    </a>
                  )}
                  {!project.githubUrl && !project.liveUrl && (
                    <span className="text-slate-600">No external links</span>
                  )}
                </div>

                <span className="font-mono text-[11px] text-slate-500">
                  Order #{project.displayOrder}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
