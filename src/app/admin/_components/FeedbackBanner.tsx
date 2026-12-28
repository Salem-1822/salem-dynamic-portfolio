'use client'

import { CheckCircle2, AlertCircle, X } from 'lucide-react'

interface FeedbackBannerProps {
  type: 'success' | 'error'
  message: string
  onDismiss?: () => void
}

export default function FeedbackBanner({
  type,
  message,
  onDismiss,
}: FeedbackBannerProps) {
  const isSuccess = type === 'success'

  return (
    <div
      role="status"
      className={`px-4 py-3.5 rounded-xl border flex items-center justify-between gap-3 text-sm transition-all ${
        isSuccess
          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
          : 'bg-red-500/10 border-red-500/20 text-red-300'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {isSuccess ? (
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        ) : (
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
        )}
        <span className="leading-snug break-words">{message}</span>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="p-1 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  )
}
