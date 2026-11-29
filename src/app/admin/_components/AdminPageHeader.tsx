import type { LucideIcon } from 'lucide-react'

interface AdminPageHeaderProps {
  title: string
  description: string
  icon: LucideIcon
  badge?: React.ReactNode
  actions?: React.ReactNode
}

export default function AdminPageHeader({
  title,
  description,
  icon: Icon,
  badge,
  actions,
}: AdminPageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-800/80">
      <div className="flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0 mt-0.5">
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl md:text-2xl font-semibold tracking-tight text-zinc-100">
              {title}
            </h1>
            {badge}
          </div>
          <p className="text-sm text-zinc-400 mt-0.5">{description}</p>
        </div>
      </div>

      {actions && <div className="shrink-0">{actions}</div>}
    </div>
  )
}
