'use client'

import { useState } from 'react'
import {
  createEducationAction,
  updateEducationAction,
  deleteEducationAction,
  type EducationActionResult,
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
  GraduationCap,
  Calendar,
} from 'lucide-react'
import { Education } from '@prisma/client'

interface EducationManagerProps {
  educations: Education[]
}

function formatDateForInput(date: Date | string | null): string {
  if (!date) return ''
  return new Date(date).toISOString().split('T')[0]
}

export default function EducationManager({ educations }: EducationManagerProps) {
  const [isCreating, setIsCreating] = useState(false)
  const [editingItem, setEditingItem] = useState<Education | null>(null)
  const [isCurrentActive, setIsCurrentActive] = useState(false)
  const [banner, setBanner] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  const handleFeedback = (
    res: EducationActionResult,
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
    createEducationAction,
    (res) => handleFeedback(res, 'create')
  )
  const [, updateAction, isUpdatePending] = useAdminAction(
    updateEducationAction,
    (res) => handleFeedback(res, 'edit')
  )
  const [, deleteAction, isDeletePending] = useAdminAction(
    deleteEducationAction,
    (res) => handleFeedback(res)
  )

  const startEditing = (edu: Education) => {
    setEditingItem(edu)
    setIsCreating(false)
    setIsCurrentActive(edu.isCurrent)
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
          {educations.length} Academic Milestone{educations.length === 1 ? '' : 's'}
        </span>
        <button
          type="button"
          onClick={() => {
            setIsCreating(!isCreating)
            setEditingItem(null)
            setIsCurrentActive(false)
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
              <span>Add Education</span>
            </>
          )}
        </button>
      </div>

      {/* Create Form Card */}
      {isCreating && (
        <div className={`${ui.card} p-6 space-y-5`}>
          <div className="flex justify-between items-center pb-3 border-b border-slate-800/80">
            <h2 className="text-sm font-semibold text-slate-100">
              Add Education Milestone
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
              <label className={ui.label}>Institution *</label>
              <input
                name="institution"
                type="text"
                required
                placeholder="e.g. OFPPT Marrakech"
                disabled={isCreatePending}
                className={ui.input}
              />
            </div>

            <div>
              <label className={ui.label}>Degree Title *</label>
              <input
                name="degree"
                type="text"
                required
                placeholder="e.g. DiplÃ´me de Technicien SpÃ©cialisÃ©"
                disabled={isCreatePending}
                className={ui.input}
              />
            </div>

            <div className="md:col-span-2">
              <label className={ui.label}>Field of Study *</label>
              <input
                name="fieldOfStudy"
                type="text"
                required
                placeholder="e.g. Digital Development - Web Full Stack"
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

            <div className="flex items-center gap-2.5 pt-1">
              <input
                id="isCurrentNew"
                name="isCurrent"
                type="checkbox"
                checked={isCurrentActive}
                onChange={(e) => setIsCurrentActive(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-blue-600 focus:ring-blue-500/30"
              />
              <label
                htmlFor="isCurrentNew"
                className="text-sm text-slate-300 select-none cursor-pointer"
              >
                Currently enrolled / In progress
              </label>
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

            <div className="md:col-span-2">
              <label className={ui.label}>Program Details & Achievements</label>
              <textarea
                name="description"
                rows={3}
                placeholder="Key coursework, engineering projects, and technical foundations..."
                disabled={isCreatePending}
                className={ui.textarea}
              />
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
                  'Create Milestone'
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Form Card */}
      {editingItem && (
        <div className={`${ui.card} p-6 space-y-5 border-blue-500/30`}>
          <div className="flex justify-between items-center pb-3 border-b border-slate-800/80">
            <h2 className="text-sm font-semibold text-slate-100">
              Edit Education:{' '}
              <span className="text-blue-400">{editingItem.institution}</span>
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
              <label className={ui.label}>Institution *</label>
              <input
                name="institution"
                type="text"
                required
                defaultValue={editingItem.institution}
                disabled={isUpdatePending}
                className={ui.input}
              />
            </div>

            <div>
              <label className={ui.label}>Degree Title *</label>
              <input
                name="degree"
                type="text"
                required
                defaultValue={editingItem.degree}
                disabled={isUpdatePending}
                className={ui.input}
              />
            </div>

            <div className="md:col-span-2">
              <label className={ui.label}>Field of Study *</label>
              <input
                name="fieldOfStudy"
                type="text"
                required
                defaultValue={editingItem.fieldOfStudy}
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

            <div className="flex items-center gap-2.5 pt-1">
              <input
                id="isCurrentEdit"
                name="isCurrent"
                type="checkbox"
                checked={isCurrentActive}
                onChange={(e) => setIsCurrentActive(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-blue-600 focus:ring-blue-500/30"
              />
              <label
                htmlFor="isCurrentEdit"
                className="text-sm text-slate-300 select-none cursor-pointer"
              >
                Currently enrolled / In progress
              </label>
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

            <div className="md:col-span-2">
              <label className={ui.label}>Program Details & Achievements</label>
              <textarea
                name="description"
                rows={3}
                defaultValue={editingItem.description || ''}
                disabled={isUpdatePending}
                className={ui.textarea}
              />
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

      {/* Timeline List */}
      <div className="space-y-4">
        {educations.length === 0 ? (
          <div className={`${ui.card} p-12 text-center text-sm text-slate-500`}>
            No academic qualifications recorded yet.
          </div>
        ) : (
          educations.map((edu) => (
            <div
              key={edu.id}
              className={`${ui.card} p-6 space-y-4 hover:border-slate-700/80 transition-colors`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-slate-100 text-base">
                        {edu.degree}
                      </h3>
                      {edu.isCurrent && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          Current
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-400 mt-0.5">
                      <span className="text-slate-200 font-medium">{edu.institution}</span>{' '}
                      &bull; {edu.fieldOfStudy}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 self-end sm:self-start">
                  <button
                    type="button"
                    onClick={() => startEditing(edu)}
                    className={ui.editIconBtn}
                    title="Edit education"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  <form action={deleteAction}>
                    <input type="hidden" name="id" value={edu.id} />
                    <button
                      type="submit"
                      disabled={isDeletePending}
                      className={ui.dangerIconBtn}
                      title="Delete education"
                      onClick={(e) => {
                        if (!confirm(`Delete "${edu.degree}" at ${edu.institution}?`)) {
                          e.preventDefault()
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </div>

              {edu.description && (
                <p className="text-sm text-slate-300 leading-relaxed pl-0 sm:pl-[54px]">
                  {edu.description}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800/80 text-xs text-slate-500">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  <span>
                    {new Date(edu.startDate).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                    })}{' '}
                    &ndash;{' '}
                    {edu.isCurrent
                      ? 'Present'
                      : edu.endDate
                        ? new Date(edu.endDate).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                          })
                        : 'Completed'}
                  </span>
                </div>
                <span className="font-mono text-[11px]">Order #{edu.displayOrder}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
