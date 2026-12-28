export const ui = {
  card: 'bg-[#0F172A]/90 border border-slate-800/90 rounded-2xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06),0_14px_32px_-12px_rgba(2,6,23,0.55)]',
  subcard: 'bg-slate-900/70 border border-slate-800/80 rounded-xl',
  label: 'block text-xs font-mono font-medium uppercase tracking-wider text-slate-400 mb-1.5',
  input:
    'w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-900/80 border border-slate-700/80 text-slate-100 placeholder:text-slate-500 transition-all focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/25 disabled:opacity-50',
  textarea:
    'w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-900/80 border border-slate-700/80 text-slate-100 placeholder:text-slate-500 leading-relaxed transition-all focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/25 disabled:opacity-50',
  select:
    'w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-900/80 border border-slate-700/80 text-slate-100 transition-all focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/25 disabled:opacity-50',
  primaryBtn:
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-500 hover:from-blue-500 hover:to-indigo-400 text-white text-sm font-semibold transition-all shadow-sm shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer',
  secondaryBtn:
    'inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 text-slate-200 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer',
  editIconBtn:
    'p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 transition-colors cursor-pointer',
  dangerIconBtn:
    'p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-50 cursor-pointer',
} as const
