'use client'

import { useState } from 'react'
import { updateProfileAction } from './actions'
import FeedbackBanner from '../_components/FeedbackBanner'
import { useAdminAction } from '../_components/useAdminAction'
import { ui } from '../_components/uiClasses'
import { Save, Loader2, MapPin, Mail, User } from 'lucide-react'
import type { Profile } from '@prisma/client'

interface ProfileFormProps {
  initialData: Profile | null
}

export default function ProfileForm({ initialData }: ProfileFormProps) {
  const [banner, setBanner] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  const [avatarUrl, setAvatarUrl] = useState(initialData?.avatarUrl || '')

  const [, formAction, isPending] = useAdminAction(updateProfileAction, (res) => {
    if (res.success && res.message) {
      setBanner({ type: 'success', text: res.message })
    } else if (!res.success && res.error) {
      setBanner({ type: 'error', text: res.error })
    }
  })

  return (
    <form action={formAction} className="space-y-6">
      {banner && (
        <FeedbackBanner
          type={banner.type}
          message={banner.text}
          onDismiss={() => setBanner(null)}
        />
      )}

      {/* Profile Summary Header Card */}
      <div
        className={`${ui.card} p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4`}
      >
        <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden flex items-center justify-center shrink-0">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl}
              alt={initialData?.fullName || 'Avatar'}
              className="w-full h-full object-cover"
            />
          ) : (
            <User className="w-7 h-7 text-slate-500" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold text-slate-100 truncate">
            {initialData?.fullName || 'Your Name'}
          </h2>
          <p className="text-sm text-slate-400 truncate">
            {initialData?.headline || 'Professional Headline'}
          </p>
          <div className="flex flex-wrap items-center gap-4 mt-1.5 text-xs text-slate-500">
            {initialData?.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {initialData.location}
              </span>
            )}
            {initialData?.email && (
              <span className="inline-flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" />
                {initialData.email}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main Profile Form Card */}
      <div className={`${ui.card} p-6 md:p-8 space-y-8`}>
        {/* Section 1: Identity */}
        <div className="space-y-5">
          <div className="border-b border-slate-800/80 pb-3">
            <h3 className="text-sm font-semibold text-slate-100">
              Identity & Biography
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Displayed prominently in your portfolio hero and about section.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={ui.label}>Full Name *</label>
              <input
                name="fullName"
                type="text"
                required
                defaultValue={initialData?.fullName || ''}
                disabled={isPending}
                className={ui.input}
              />
            </div>

            <div>
              <label className={ui.label}>Headline *</label>
              <input
                name="headline"
                type="text"
                required
                defaultValue={initialData?.headline || ''}
                disabled={isPending}
                placeholder="e.g. Full-Stack Web Developer & Cybersecurity Enthusiast"
                className={ui.input}
              />
            </div>

            <div className="md:col-span-2">
              <label className={ui.label}>Biography *</label>
              <textarea
                name="bio"
                rows={4}
                required
                defaultValue={initialData?.bio || ''}
                disabled={isPending}
                className={ui.textarea}
              />
            </div>
          </div>
        </div>

        {/* Section 2: Contact & Location */}
        <div className="space-y-5">
          <div className="border-b border-slate-800/80 pb-3">
            <h3 className="text-sm font-semibold text-slate-100">
              Contact & Location
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Public contact details displayed to visitors and recruiters.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className={ui.label}>Public Email *</label>
              <input
                name="email"
                type="email"
                required
                defaultValue={initialData?.email || ''}
                disabled={isPending}
                className={ui.input}
              />
            </div>

            <div>
              <label className={ui.label}>Phone Number</label>
              <input
                name="phone"
                type="text"
                defaultValue={initialData?.phone || ''}
                disabled={isPending}
                placeholder="+212 600-000000"
                className={ui.input}
              />
            </div>

            <div>
              <label className={ui.label}>Location *</label>
              <input
                name="location"
                type="text"
                required
                defaultValue={initialData?.location || ''}
                disabled={isPending}
                placeholder="Marrakech, Morocco"
                className={ui.input}
              />
            </div>
          </div>
        </div>

        {/* Section 3: Social & Avatar */}
        <div className="space-y-5">
          <div className="border-b border-slate-800/80 pb-3">
            <h3 className="text-sm font-semibold text-slate-100">
              Social Profiles & Avatar
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              External links and profile image URL.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={ui.label}>GitHub URL</label>
              <input
                name="githubUrl"
                type="url"
                defaultValue={initialData?.githubUrl || ''}
                disabled={isPending}
                placeholder="https://github.com/..."
                className={`${ui.input} font-mono text-xs`}
              />
            </div>

            <div>
              <label className={ui.label}>LinkedIn URL</label>
              <input
                name="linkedinUrl"
                type="url"
                defaultValue={initialData?.linkedinUrl || ''}
                disabled={isPending}
                placeholder="https://linkedin.com/in/..."
                className={`${ui.input} font-mono text-xs`}
              />
            </div>

            <div className="md:col-span-2">
              <label className={ui.label}>Avatar Image URL</label>
              <input
                name="avatarUrl"
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                disabled={isPending}
                placeholder="https://github.com/Salem-1822.png"
                className={`${ui.input} font-mono text-xs`}
              />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800/80 flex justify-end">
          <button type="submit" disabled={isPending} className={ui.primaryBtn}>
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving Changes...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Profile</span>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  )
}
