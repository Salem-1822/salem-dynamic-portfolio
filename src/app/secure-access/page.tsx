import { Suspense } from 'react'
import Image from 'next/image'
import { redirect } from 'next/navigation'
import { ShieldCheck } from 'lucide-react'
import { getCurrentAdmin } from '@/lib/auth'
import LoginForm from './LoginForm'
import SecureAccessShell from './SecureAccessShell'

export const metadata = {
  title: 'Authentication Gateway',
  robots: {
    index: false,
    follow: false,
  },
}

async function SecureAccessContent() {
  const currentAdmin = await getCurrentAdmin()
  if (currentAdmin) {
    redirect('/admin')
  }

  return (
    <div className="glass-surface w-full max-w-md rounded-2xl p-7 sm:p-9">
      <div className="mb-7 text-center flex flex-col items-center">
        <Image
          src="/images/sz-logo.png"
          alt="Salem Zaafrou"
          width={44}
          height={44}
          preload
          className="h-11 w-11 rounded-[12px] object-contain mb-4 shadow-sm"
        />

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-blue-200 dark:border-blue-500/30 bg-blue-50/90 dark:bg-blue-950/60 text-[10px] font-mono font-semibold uppercase tracking-[0.18em] text-blue-700 dark:text-blue-300 mb-3">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
          Restricted Entry
        </span>

        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Authentication Gateway
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
          Sign in to continue. Access attempts are logged and monitored.
        </p>
      </div>

      <LoginForm />

      <div className="mt-7 pt-4 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-center gap-2 text-slate-500 dark:text-slate-400">
        <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
        <p className="text-[10px] font-mono uppercase tracking-[0.2em]">
          Cryptographic Integrity Active
        </p>
      </div>
    </div>
  )
}

export default function SecureAccessPage() {
  return (
    <SecureAccessShell>
      <Suspense
        fallback={
          <div className="glass-surface w-full max-w-md rounded-2xl p-8 text-center">
            <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
              Initializing secure perimeter...
            </p>
          </div>
        }
      >
        <SecureAccessContent />
      </Suspense>
    </SecureAccessShell>
  )
}
