'use client'

import { useState } from 'react'
import {
  createSkillAction,
  updateSkillAction,
  deleteSkillAction,
  type SkillActionResult,
} from './actions'
import FeedbackBanner from '../_components/FeedbackBanner'
import { useAdminAction } from '../_components/useAdminAction'
import { ui } from '../_components/uiClasses'
import { Plus, Trash2, Edit2, X, Loader2, Cpu } from 'lucide-react'
import { Skill, SkillCategory } from '@prisma/client'

const CATEGORIES: SkillCategory[] = [
  'FRONTEND',
  'BACKEND',
  'DATABASE',
  'DEVOPS_TOOLS',
  'SECURITY',
  'AI_TOOLS',
]

function categoryLabel(cat: SkillCategory): string {
  switch (cat) {
    case 'FRONTEND':
      return 'Frontend'
    case 'BACKEND':
      return 'Backend'
    case 'DATABASE':
      return 'Database'
    case 'DEVOPS_TOOLS':
      return 'DevOps & Tools'
    case 'SECURITY':
      return 'Security'
    case 'AI_TOOLS':
      return 'AI & Tools'
  }
}

interface SkillManagerProps {
  skills: Skill[]
}

export default function SkillManager({ skills }: SkillManagerProps) {
  const [isCreating, setIsCreating] = useState(false)
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')
  const [banner, setBanner] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  const handleFeedback = (
    res: SkillActionResult,
    closeMode?: 'create' | 'edit'
  ) => {
    if (res.success && res.message) {
      setBanner({ type: 'success', text: res.message })
      if (closeMode === 'create') setIsCreating(false)
      if (closeMode === 'edit') setEditingSkill(null)
    } else if (!res.success && res.error) {
      setBanner({ type: 'error', text: res.error })
    }
  }

  const [, createAction, isCreatePending] = useAdminAction(
    createSkillAction,
    (res) => handleFeedback(res, 'create')
  )
  const [, updateAction, isUpdatePending] = useAdminAction(
    updateSkillAction,
    (res) => handleFeedback(res, 'edit')
  )
  const [, deleteAction, isDeletePending] = useAdminAction(
    deleteSkillAction,
    (res) => handleFeedback(res)
  )

  const filteredSkills =
    selectedCategory === 'ALL'
      ? skills
      : skills.filter((s) => s.category === selectedCategory)

  return (
    <div className="space-y-6">
      {banner && (
        <FeedbackBanner
          type={banner.type}
          message={banner.text}
          onDismiss={() => setBanner(null)}
        />
      )}

      {/* Filter Tabs + Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer border ${
              selectedCategory === 'ALL'
                ? 'bg-blue-600 text-white border-blue-500'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-800/70'
            }`}
          >
            All ({skills.length})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer border ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white border-blue-500'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-800/70'
              }`}
            >
              {categoryLabel(cat)} ({skills.filter((s) => s.category === cat).length})
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setIsCreating(!isCreating)
            setEditingSkill(null)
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
              <span>Add Skill</span>
            </>
          )}
        </button>
      </div>

      {/* Create Form */}
      {isCreating && (
        <div className={`${ui.card} p-6 space-y-5`}>
          <div className="flex justify-between items-center pb-3 border-b border-slate-800/80">
            <h2 className="text-sm font-semibold text-slate-100">Add New Skill</h2>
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
              <label className={ui.label}>Skill Name *</label>
              <input
                name="name"
                type="text"
                required
                placeholder="e.g. Next.js"
                disabled={isCreatePending}
                className={ui.input}
              />
            </div>

            <div>
              <label className={ui.label}>Category *</label>
              <select
                name="category"
                required
                defaultValue="FRONTEND"
                disabled={isCreatePending}
                className={ui.select}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {categoryLabel(cat)} ({cat})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={ui.label}>Proficiency Level (1 - 100)</label>
              <input
                name="level"
                type="number"
                min={1}
                max={100}
                defaultValue={90}
                disabled={isCreatePending}
                className={ui.input}
              />
            </div>

            <div>
              <label className={ui.label}>Icon Identifier</label>
              <input
                name="icon"
                type="text"
                placeholder="e.g. nextdotjs, typescript, docker"
                disabled={isCreatePending}
                className={`${ui.input} font-mono text-xs`}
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

            <div className="flex items-end justify-end">
              <button
                type="submit"
                disabled={isCreatePending}
                className={`${ui.primaryBtn} w-full md:w-auto`}
              >
                {isCreatePending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating...</span>
                  </>
                ) : (
                  'Create Skill'
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Form */}
      {editingSkill && (
        <div className={`${ui.card} p-6 space-y-5 border-blue-500/30`}>
          <div className="flex justify-between items-center pb-3 border-b border-slate-800/80">
            <h2 className="text-sm font-semibold text-slate-100">
              Edit Skill: <span className="text-blue-400">{editingSkill.name}</span>
            </h2>
            <button
              type="button"
              onClick={() => setEditingSkill(null)}
              className="p-1 rounded-lg text-slate-500 hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form
            key={editingSkill.id}
            action={updateAction}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <input type="hidden" name="id" value={editingSkill.id} />

            <div>
              <label className={ui.label}>Skill Name *</label>
              <input
                name="name"
                type="text"
                required
                defaultValue={editingSkill.name}
                disabled={isUpdatePending}
                className={ui.input}
              />
            </div>

            <div>
              <label className={ui.label}>Category *</label>
              <select
                name="category"
                required
                defaultValue={editingSkill.category}
                disabled={isUpdatePending}
                className={ui.select}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {categoryLabel(cat)} ({cat})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={ui.label}>Proficiency Level (1 - 100)</label>
              <input
                name="level"
                type="number"
                min={1}
                max={100}
                defaultValue={editingSkill.level ?? ''}
                disabled={isUpdatePending}
                className={ui.input}
              />
            </div>

            <div>
              <label className={ui.label}>Icon Identifier</label>
              <input
                name="icon"
                type="text"
                defaultValue={editingSkill.icon ?? ''}
                disabled={isUpdatePending}
                className={`${ui.input} font-mono text-xs`}
              />
            </div>

            <div>
              <label className={ui.label}>Display Order</label>
              <input
                name="displayOrder"
                type="number"
                defaultValue={editingSkill.displayOrder}
                disabled={isUpdatePending}
                className={ui.input}
              />
            </div>

            <div className="flex items-end justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditingSkill(null)}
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
                    <span>Updating...</span>
                  </>
                ) : (
                  'Save Changes'
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Skills Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSkills.length === 0 ? (
          <div
            className={`${ui.card} col-span-full py-12 text-center text-sm text-slate-500`}
          >
            No skills found for this category.
          </div>
        ) : (
          filteredSkills.map((skill) => (
            <div
              key={skill.id}
              className={`${ui.card} p-5 flex flex-col justify-between gap-4 hover:border-slate-700/80 transition-colors`}
            >
              <div className="flex justify-between items-start gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
                      <Cpu className="w-3.5 h-3.5" />
                    </div>
                    <h3 className="font-semibold text-slate-100 text-sm truncate">
                      {skill.name}
                    </h3>
                  </div>
                  <span className="inline-block mt-2 text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-900 text-slate-400 border border-slate-800">
                    {skill.category}
                  </span>
                </div>

                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSkill(skill)
                      setIsCreating(false)
                      setBanner(null)
                    }}
                    className={ui.editIconBtn}
                    title="Edit skill"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  <form action={deleteAction}>
                    <input type="hidden" name="id" value={skill.id} />
                    <button
                      type="submit"
                      disabled={isDeletePending}
                      className={ui.dangerIconBtn}
                      title="Delete skill"
                      onClick={(e) => {
                        if (!confirm(`Delete skill "${skill.name}"?`)) {
                          e.preventDefault()
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </div>

              {skill.level !== null && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Proficiency</span>
                    <span className="font-mono font-medium text-blue-400">
                      {skill.level}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full transition-all duration-300"
                      style={{ width: `${skill.level}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-between items-center text-xs text-slate-500 pt-3 border-t border-slate-800/80 font-mono">
                <span>icon: {skill.icon || 'default'}</span>
                <span>#{skill.displayOrder}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
