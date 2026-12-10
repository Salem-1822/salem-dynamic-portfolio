'use client'

import { useActionState, useRef, useState } from 'react'
import {
  submitContactMessageAction,
  type ContactActionResult,
} from '@/app/actions'
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react'
import { GitHubIcon, LinkedInIcon } from './SocialIcons'

interface ContactSectionProps {
  email: string
  location: string
  phone?: string | null
  githubUrl?: string | null
  linkedinUrl?: string | null
}

const inputStyle =
  'w-full px-4 py-3 text-sm rounded-lg bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-all focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-blue-600 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-600/15 dark:focus:ring-blue-500/20 disabled:opacity-50'

export default function ContactSection({
  email,
  location,
  phone,
  githubUrl,
  linkedinUrl,
}: ContactSectionProps) {
  const formRef = useRef<HTMLFormElement | null>(null)
  const [feedback, setFeedback] = useState<ContactActionResult | null>(null)

  const [, formAction, isPending] = useActionState<
    ContactActionResult | null,
    FormData
  >(async (prev, formData) => {
    const result = await submitContactMessageAction(prev, formData)
    setFeedback(result)
    if (result.success) {
      formRef.current?.reset()
    }
    return result
  }, null)

  return (
    <section
      id="contact"
      className="relative scroll-mt-20 py-20 sm:py-24 bg-transparent overflow-hidden transition-colors duration-300"
    >
      {/* Ambient radial mesh lighting behind Contact */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_72%_45%,rgba(59,130,246,0.08),rgba(99,102,241,0.05)_48%,rgba(6,182,212,0.03)_66%,transparent_76%)] dark:bg-[radial-gradient(ellipse_60%_50%_at_72%_45%,rgba(59,130,246,0.13),rgba(99,102,241,0.08)_50%,transparent_76%)]"
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Info Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-mono font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400">
                05 // Connect
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Get in Touch
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed pt-1">
                Interested in collaborating on a full-stack architecture, security audit, or engineering role? Send a direct inquiry using the form.
              </p>
            </div>

            <div className="space-y-3.5 pt-2 text-sm">
              <a
                href={`mailto:${email}`}
                className="glass-card flex items-center gap-3 p-3.5 rounded-xl"
              >
                <span className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/25 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </span>
                <span className="font-mono text-xs text-slate-700 dark:text-slate-300 truncate">
                  {email}
                </span>
              </a>

              <div className="glass-surface flex items-center gap-3 p-3.5 rounded-xl">
                <span className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 text-slate-600 dark:text-slate-400 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </span>
                <span className="text-xs font-mono text-slate-700 dark:text-slate-300">
                  {location}
                </span>
              </div>

              {phone && (
                <div className="glass-surface flex items-center gap-3 p-3.5 rounded-xl">
                  <span className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 text-slate-600 dark:text-slate-400 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-mono text-slate-700 dark:text-slate-300">
                    {phone}
                  </span>
                </div>
              )}
            </div>

            {(githubUrl || linkedinUrl) && (
              <div className="flex items-center gap-3 pt-2">
                {githubUrl && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-card inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-mono text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    <GitHubIcon className="w-4 h-4" />
                    <span>GitHub</span>
                  </a>
                )}

                {linkedinUrl && (
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-card inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-mono text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    <LinkedInIcon className="w-4 h-4" />
                    <span>LinkedIn</span>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7">
            <form
              ref={formRef}
              action={formAction}
              className="relative glass-surface rounded-2xl p-6 sm:p-8 space-y-5"
            >
              {/* Off-screen honeypot field for automated bot filtering */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
              >
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>
              {feedback?.success && feedback.message && (
                <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 text-sm flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{feedback.message}</span>
                </div>
              )}

              {feedback && !feedback.success && feedback.error && (
                <div className="p-4 rounded-xl border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-200 text-sm flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                  <span>{feedback.error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-fullName"
                    className="block text-xs font-mono font-medium text-slate-600 dark:text-slate-400 mb-1.5"
                  >
                    Full Name *
                  </label>
                  <input
                    id="contact-fullName"
                    name="fullName"
                    type="text"
                    required
                    minLength={2}
                    placeholder="John Doe"
                    disabled={isPending}
                    className={inputStyle}
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-mono font-medium text-slate-600 dark:text-slate-400 mb-1.5"
                  >
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    placeholder="john@example.com"
                    disabled={isPending}
                    className={inputStyle}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-mono font-medium text-slate-600 dark:text-slate-400 mb-1.5"
                >
                  Subject *
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  minLength={3}
                  placeholder="Project collaboration or job opportunity"
                  disabled={isPending}
                  className={inputStyle}
                />
              </div>

              <div>
                <label
                  htmlFor="contact-content"
                  className="block text-xs font-mono font-medium text-slate-600 dark:text-slate-400 mb-1.5"
                >
                  Message *
                </label>
                <textarea
                  id="contact-content"
                  name="content"
                  rows={5}
                  required
                  minLength={10}
                  placeholder="Share details about your project, timeline, or role..."
                  disabled={isPending}
                  className={`${inputStyle} resize-y leading-relaxed`}
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  Protected by server-side validation &amp; rate limiting.
                </p>

                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 dark:hover:bg-blue-500 shadow-sm hover:shadow transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shrink-0"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
