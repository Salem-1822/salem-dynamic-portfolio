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
  'w-full px-4 py-3 text-sm rounded-lg bg-black border border-white/15 text-white placeholder-zinc-500 transition-colors focus:outline-none focus:border-white focus:ring-1 focus:ring-white disabled:opacity-50'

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
    <section id="contact" className="scroll-mt-20 py-20 bg-zinc-950/60">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Info Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-mono uppercase tracking-widest text-zinc-500">
                05 // Connect
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Get in Touch
              </h2>
              <p className="text-sm text-zinc-400 leading-relaxed pt-1">
                Interested in collaborating on a full-stack architecture, security audit, or engineering role? Send a direct inquiry using the form.
              </p>
            </div>

            <div className="space-y-3.5 pt-2 text-sm">
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-3 p-3.5 rounded-xl border border-white/10 bg-black hover:border-white/30 transition-colors"
              >
                <Mail className="w-4 h-4 text-zinc-400 shrink-0" />
                <span className="font-mono text-xs text-zinc-200 truncate">
                  {email}
                </span>
              </a>

              <div className="flex items-center gap-3 p-3.5 rounded-xl border border-white/10 bg-black">
                <MapPin className="w-4 h-4 text-zinc-400 shrink-0" />
                <span className="text-xs font-mono text-zinc-300">{location}</span>
              </div>

              {phone && (
                <div className="flex items-center gap-3 p-3.5 rounded-xl border border-white/10 bg-black">
                  <Phone className="w-4 h-4 text-zinc-400 shrink-0" />
                  <span className="text-xs font-mono text-zinc-300">{phone}</span>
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
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/15 bg-black text-xs font-mono text-zinc-300 hover:text-white hover:border-white/40 transition-colors"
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
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/15 bg-black text-xs font-mono text-zinc-300 hover:text-white hover:border-white/40 transition-colors"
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
              className="rounded-2xl border border-white/10 bg-black p-6 sm:p-8 space-y-5"
            >
              {feedback?.success && feedback.message && (
                <div className="p-4 rounded-xl border border-white/25 bg-white/5 text-white text-sm flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-white shrink-0 mt-0.5" />
                  <span>{feedback.message}</span>
                </div>
              )}

              {feedback && !feedback.success && feedback.error && (
                <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-300 text-sm flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span>{feedback.error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-fullName"
                    className="block text-xs font-mono text-zinc-400 mb-1.5"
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
                    className="block text-xs font-mono text-zinc-400 mb-1.5"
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
                  className="block text-xs font-mono text-zinc-400 mb-1.5"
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
                  className="block text-xs font-mono text-zinc-400 mb-1.5"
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
                <p className="text-[11px] font-mono text-zinc-500">
                  Protected by server-side validation &amp; rate limiting.
                </p>

                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-white text-black text-sm font-semibold hover:bg-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shrink-0"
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
