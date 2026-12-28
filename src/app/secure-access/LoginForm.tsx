'use client'

import { useActionState } from 'react'
import { Loader2, LockKeyhole } from 'lucide-react'
import { loginAction } from './actions'

export default function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, null)

  return (
    <form action={formAction} className="space-y-5">
      {state?.error && (
        <div
          role="alert"
          className="px-3.5 py-2.5 text-xs font-medium rounded-lg bg-red-50 border border-red-200 text-red-700 dark:bg-red-950/50 dark:border-red-900/70 dark:text-red-300"
        >
          {state.error}
        </div>
      )}

      <div>
        <label
          htmlFor="email"
          className="block text-xs font-mono font-medium tracking-wider uppercase text-slate-600 dark:text-slate-400 mb-2"
        >
          Identifier
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="admin@domain.com"
          disabled={isPending}
          className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white/90 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 dark:focus:border-blue-500 dark:focus:ring-blue-500/25 disabled:opacity-50 transition-all"
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="block text-xs font-mono font-medium tracking-wider uppercase text-slate-600 dark:text-slate-400 mb-2"
        >
          Secret Key
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="••••••••••••"
          disabled={isPending}
          className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white/90 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 dark:focus:border-blue-500 dark:focus:ring-blue-500/25 disabled:opacity-50 transition-all"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full py-2.5 px-4 text-sm font-semibold rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 dark:from-blue-600 dark:to-indigo-500 dark:hover:from-blue-500 dark:hover:to-indigo-400 text-white shadow-sm hover:shadow-md shadow-blue-600/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#090D16] focus-visible:ring-blue-500 disabled:opacity-60 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Validating...</span>
          </>
        ) : (
          <>
            <LockKeyhole className="h-4 w-4" />
            <span>Authenticate</span>
          </>
        )}
      </button>
    </form>
  )
}
