'use client'

import { GithubGraph } from '@/components/ui/github-graph'

interface GithubActivityProps {
  account?: string
}

export default function GithubActivity({
  account = 'Salem-1822',
}: GithubActivityProps) {
  return (
    <section
      id="github-activity"
      className="relative scroll-mt-20 py-20 sm:py-24 bg-transparent overflow-hidden transition-colors duration-300"
    >
      {/* Subtle ambient radial glow matching Contact & public theme */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_50%_at_50%_50%,rgba(59,130,246,0.06),rgba(99,102,241,0.04)_50%,transparent_75%)] dark:bg-[radial-gradient(ellipse_55%_50%_at_50%_50%,rgba(59,130,246,0.12),rgba(99,102,241,0.07)_50%,transparent_75%)]"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-mono font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400">
            06 // Open Source
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            GitHub Activity
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl">
            Recent commits, pull requests, and public contributions synced directly from GitHub.
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5 sm:p-7">
          <GithubGraph
            account={account}
            months={12}
            autoFit
            showLegend
            showAccount
            animation="wave"
            ambientEffect="twinkle"
            ambientIntensity={0.45}
            variant="github"
          />
        </div>
      </div>
    </section>
  )
}
