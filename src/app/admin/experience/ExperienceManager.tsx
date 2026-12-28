'use client'

import { useState } from 'react'
import {
  createExperienceAction,
  updateExperienceAction,
  deleteExperienceAction,
  type ExperienceActionResult,
} from './actions'
import FeedbackBanner from '../_components/FeedbackBanner'
import { useAdminAction } from '../_components/useAdminAction'
import { ui } from '../_components/uiClasses'
import {
  Plus,
  Trash2,
  Edit2,
  X,
  Loader2,
  Briefcase,
  Calendar,
  MapPin,
  Tag,
} from 'lucide-react'
import { Experience, Skill, ExperienceSkill } from '@prisma/client'

type ExperienceWithSkills = Experience & {
  skills: (ExperienceSkill & { skill: Skill })[]
}

interface ExperienceManagerProps {
  experiences: ExperienceWithSkills[]
  allSkills: Skill[]
}

function formatDateForInput(date: Date | string | null): string {
  if (!date) return ''
  return new Date(date).toISOString().split('T')[0]
}

export default function ExperienceManager({
  experiences,
  allSkills,
}: ExperienceManagerProps) {
  const [isCreating, setIsCreating] = useState(false)
  const [editingItem, setEditingItem] = useState<ExperienceWithSkills | null>(null)
  const [isCurrentActive, setIsCurrentActive] = useState(false)
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([])
  const [banner, setBanner] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  const handleFeedback = (
    res: ExperienceActionResult,
    closeMode?: 'create' | 'edit'
  ) => {
    if (res.success && res.message) {
      setBanner({ type: 'success', text: res.message })
      if (closeMode === 'create') setIsCreating(false)
      if (closeMode === 'edit') setEditingItem(null)
    } else if (!res.success && res.error) {
      setBanner({ type: 'error', text: res.error })
    }
  }

  const [, createAction, isCreatePending] = useAdminAction(
    createExperienceAction,
    (res) => handleFeedback(res, 'create')
  )
  const [, updateAction, isUpdatePending] = useAdminAction(
    updateExperienceAction,
    (res) => handleFeedback(res, 'edit')
  )
  const [, deleteAction, isDeletePending] = useAdminAction(
    deleteExperienceAction,
    (res) => handleFeedback(res)
  )

  const toggleSkill = (id: string) => {
    setSelectedSkillIds((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    )
  }

  const startEditing = (exp: ExperienceWithSkills) => {
    setEditingItem(exp)
    setIsCreating(false)
    setIsCurrentActive(exp.isCurrent)
    setSelectedSkillIds(exp.skills.map((s) => s.skillId))
    setBanner(null)
  }

  return (
    <div className="space-y-6">
      {banner && (
        <FeedbackBanner
          type={banner.type}
          message={banner.text}
          onDismiss={() => setBanner(null)}
        />
      )}

      {/* Control Bar */}
      <div className="flex justify-between items-center gap-4">
        <span className="text-sm font-medium text-slate-400">
          {experiences.length} Career Role{experiences.length === 1 ? '' : 's'}
        </span>
        <button
          type="button"
          onClick={() => {
            setIsCreating(!isCreating)
            setEditingItem(null)
            setIsCurrentActive(false)
            setSelectedSkillIds([])
            setBanner(null)
          }}
          className={isCreating ? ui.secondaryBtn : ui.primaryBtn}
        >
          {isCreating ? (
            <>
              <X className="w-4 h-4" />
              <span>Cancel</span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              <span>Add Experience</span>
            </>
          )}
        </button>
      </div>

      {/* Create Card */}
      {isCreating && (
        <div className={`${ui.card} p-6 space-y-5`}>
          <div className="flex justify-between items-center pb-3 border-b border-slate-800/80">
            <h2 className="text-sm font-semibold text-slate-100">
              Add Career Experience
            </h2>
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="p-1 rounded-lg text-slate-500 hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form action={createAction} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={ui.label}>Company / Organization *</label>
              <input
                name="company"
                type="text"
                required
                placeholder="e.g. Freelance / Tech Solutions"
                disabled={isCreatePending}
                className={ui.input}
              />
            </div>

            <div>
              <label className={ui.label}>Position / Role *</label>
              <input
                name="position"
                type="text"
                required
                placeholder="e.g. Full-Stack Developer & Software Engineer"
                disabled={isCreatePending}
                className={ui.input}
              />
            </div>

            <div>
              <label className={ui.label}>Location</label>
              <input
                name="location"
                type="text"
                placeholder="e.g. Marrakech, Morocco"
                disabled={isCreatePending}
                className={ui.input}
              />
            </div>

            <div>
              <label className={ui.label}>Display Order</label>
              <input
                name="displayOrder"
                type="number"
                defaultValue={0}
                disabled={isCreatePending}
                className={ui.input}
              />
            </div>

            <div>
              <label className={ui.label}>Start Date *</label>
              <input
                name="startDate"
                type="date"
                required
                disabled={isCreatePending}
                className={ui.input}
              />
            </div>

            <div>
              <label className={ui.label}>End Date</label>
              <input
                name="endDate"
                type="date"
                disabled={isCurrentActive || isCreatePending}
                className={ui.input}
              />
            </div>

            <div className="md:col-span-2 flex items-center gap-2.5 pt-1">
              <input
                id="isCurrentExpNew"
                name="isCurrent"
                type="checkbox"
                checked={isCurrentActive}
                onChange={(e) => setIsCurrentActive(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-blue-600 focus:ring-blue-500/30"
              />
              <label
                htmlFor="isCurrentExpNew"
                className="text-sm text-slate-300 select-none cursor-pointer"
              >
                Present role (currently working here)
              </label>
            </div>

            <div className="md:col-span-2">
              <label className={ui.label}>
                Role Description & Architectural Achievements *
              </label>
              <textarea
                name="description"
                rows={4}
                required
                placeholder="Architecture engineered, backend APIs developed, security hardening implemented..."
                disabled={isCreatePending}
                className={ui.textarea}
              />
            </div>

            {/* Multi-Select Skills */}
            <div className="md:col-span-2 border-t border-slate-800/80 pt-4">
              <label className={ui.label}>
                Linked Technical Skills ({selectedSkillIds.length} selected)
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

            <div className="md:col-span-2 flex justify-end pt-2">
              <button
                type="submit"
                disabled={isCreatePending}
                className={ui.primaryBtn}
              >
                {isCreatePending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  'Create Experience'
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Card */}
      {editingItem && (
        <div className={`${ui.card} p-6 space-y-5 border-blue-500/30`}>
          <div className="flex justify-between items-center pb-3 border-b border-slate-800/80">
            <h2 className="text-sm font-semibold text-slate-100">
              Edit Experience:{' '}
              <span className="text-blue-400">
                {editingItem.position} @ {editingItem.company}
              </span>
            </h2>
            <button
              type="button"
              onClick={() => setEditingItem(null)}
              className="p-1 rounded-lg text-slate-500 hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form
            key={editingItem.id}
            action={updateAction}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <input type="hidden" name="id" value={editingItem.id} />

            <div>
              <label className={ui.label}>Company / Organization *</label>
              <input
                name="company"
                type="text"
                required
                defaultValue={editingItem.company}
                disabled={isUpdatePending}
                className={ui.input}
              />
            </div>

            <div>
              <label className={ui.label}>Position / Role *</label>
              <input
                name="position"
                type="text"
                required
                defaultValue={editingItem.position}
                disabled={isUpdatePending}
                className={ui.input}
              />
            </div>

            <div>
              <label className={ui.label}>Location</label>
              <input
                name="location"
                type="text"
                defaultValue={editingItem.location || ''}
                disabled={isUpdatePending}
                className={ui.input}
              />
            </div>

            <div>
              <label className={ui.label}>Display Order</label>
              <input
                name="displayOrder"
                type="number"
                defaultValue={editingItem.displayOrder}
                disabled={isUpdatePending}
                className={ui.input}
              />
            </div>

            <div>
              <label className={ui.label}>Start Date *</label>
              <input
                name="startDate"
                type="date"
                required
                defaultValue={formatDateForInput(editingItem.startDate)}
                disabled={isUpdatePending}
                className={ui.input}
              />
            </div>

            <div>
              <label className={ui.label}>End Date</label>
              <input
                name="endDate"
                type="date"
                defaultValue={formatDateForInput(editingItem.endDate)}
                disabled={isCurrentActive || isUpdatePending}
                className={ui.input}
              />
            </div>

            <div className="md:col-span-2 flex items-center gap-2.5 pt-1">
              <input
                id="isCurrentExpEdit"
                name="isCurrent"
                type="checkbox"
                checked={isCurrentActive}
                onChange={(e) => setIsCurrentActive(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-blue-600 focus:ring-blue-500/30"
              />
              <label
                htmlFor="isCurrentExpEdit"
                className="text-sm text-slate-300 select-none cursor-pointer"
              >
                Present role (currently working here)
              </label>
            </div>

            <div className="md:col-span-2">
              <label className={ui.label}>
                Role Description & Architectural Achievements *
              </label>
              <textarea
                name="description"
                rows={4}
                required
                defaultValue={editingItem.description}
                disabled={isUpdatePending}
                className={ui.textarea}
              />
            </div>

            {/* Multi-Select Skills */}
            <div className="md:col-span-2 border-t border-slate-800/80 pt-4">
              <label className={ui.label}>
                Linked Technical Skills ({selectedSkillIds.length} selected)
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
                onClick={() => setEditingItem(null)}
                className={ui.secondaryBtn}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUpdatePending}
                className={ui.primaryBtn}
              >
                {isUpdatePending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  'Save Changes'
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Experience Timeline List */}
      <div className="space-y-4">
        {experiences.length === 0 ? (
          <div className={`${ui.card} p-12 text-center text-sm text-slate-500`}>
            No career experience entries found.
          </div>
        ) : (
          experiences.map((exp) => (
            <div
              key={exp.id}
              className={`${ui.card} p-6 space-y-4 hover:border-slate-700/80 transition-colors`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-slate-100 text-base">
                        {exp.position}
                      </h3>
                      {exp.isCurrent && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          Current
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-400 font-medium mt-0.5">
                      {exp.company}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 self-end sm:self-start">
                  <button
                    type="button"
                    onClick={() => startEditing(exp)}
                    className={ui.editIconBtn}
                    title="Edit experience"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  <form action={deleteAction}>
                    <input type="hidden" name="id" value={exp.id} />
                    <button
                      type="submit"
                      disabled={isDeletePending}
                      className={ui.dangerIconBtn}
                      title="Delete experience"
                      onClick={(e) => {
                        if (!confirm(`Delete role "${exp.position}" at ${exp.company}?`)) {
                          e.preventDefault()
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                {exp.description}
              </p>

              {exp.skills.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-slate-500 mr-1" />
                  {exp.skills.map(({ skill }) => (
                    <span
                      key={skill.id}
                      className="px-2.5 py-0.5 rounded-md text-xs font-mono bg-slate-900 border border-slate-800 text-slate-300"
                    >
                      {skill.name}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800/80 text-xs text-slate-500">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    {new Date(exp.startDate).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                    })}{' '}
                    &ndash;{' '}
                    {exp.isCurrent
                      ? 'Present'
                      : exp.endDate
                        ? new Date(exp.endDate).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                          })
                        : 'Present'}
                  </span>

                  {exp.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-500" />
                      {exp.location}
                    </span>
                  )}
                </div>

                <span className="font-mono text-[11px]">Order #{exp.displayOrder}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
