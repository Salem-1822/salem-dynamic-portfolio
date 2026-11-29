import type { Skill, SkillCategory } from '@prisma/client'
import { Database, Layers, Server, Shield, Wrench } from 'lucide-react'

interface SkillsMatrixProps {
  skills: Skill[]
}

const CATEGORY_ORDER: SkillCategory[] = [
  'FRONTEND',
  'BACKEND',
  'DATABASE',
  'DEVOPS_TOOLS',
  'SECURITY',
]

const CATEGORY_META: Record<
  SkillCategory,
  { label: string; tag: string; icon: typeof Layers }
> = {
  FRONTEND: { label: 'Frontend', tag: 'UI & Client', icon: Layers },
  BACKEND: { label: 'Backend', tag: 'APIs & Logic', icon: Server },
  DATABASE: { label: 'Database', tag: 'Data & Storage', icon: Database },
  DEVOPS_TOOLS: { label: 'DevOps & Tools', tag: 'Infra & CI/CD', icon: Wrench },
  SECURITY: { label: 'Security', tag: 'AppSec & Defense', icon: Shield },
}

export default function SkillsMatrix({ skills }: SkillsMatrixProps) {
  const grouped = CATEGORY_ORDER.map((category) => ({
    category,
    meta: CATEGORY_META[category],
    items: skills.filter((s) => s.category === category),
  })).filter((group) => group.items.length > 0)

  return (
    <section
      id="skills"
      className="scroll-mt-20 py-20 border-b border-white/10 bg-black"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-mono uppercase tracking-widest text-zinc-500">
              01 // Capabilities
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Technical Skills Matrix
            </h2>
          </div>
          <p className="text-sm text-zinc-400 max-w-md">
            Core technologies across full-stack engineering, database architecture, containerization, and application security.
          </p>
        </div>

        {grouped.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-zinc-950 p-10 text-center text-sm text-zinc-500">
            Technical skills are being updated.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {grouped.map(({ category, meta, items }) => {
              const Icon = meta.icon
              return (
                <div
                  key={category}
                  className="rounded-2xl border border-white/10 bg-zinc-950 p-6 space-y-5 hover:border-white/25 transition-colors"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg border border-white/15 bg-white/5 flex items-center justify-center text-white">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-white">
                          {meta.label}
                        </h3>
                        <p className="text-[11px] font-mono text-zinc-500">
                          {meta.tag}
                        </p>
                      </div>
                    </div>

                    <span className="text-xs font-mono text-zinc-500 px-2 py-0.5 rounded border border-white/10 bg-black">
                      {String(items.length).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="space-y-4">
                    {items.map((skill) => (
                      <div key={skill.id} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-zinc-100">
                            {skill.name}
                          </span>
                          <div className="flex items-center gap-2">
                            {skill.level !== null && (
                              <span className="text-xs font-mono text-zinc-400">
                                {skill.level}%
                              </span>
                            )}
                          </div>
                        </div>

                        {skill.level !== null ? (
                          <div className="w-full h-1.5 rounded-full bg-zinc-900 overflow-hidden">
                            <div
                              className="h-full bg-white rounded-full"
                              style={{ width: `${skill.level}%` }}
                            />
                          </div>
                        ) : (
                          <span className="inline-block text-[11px] font-mono text-zinc-400 px-2 py-0.5 rounded border border-white/10 bg-white/5">
                            {category}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
