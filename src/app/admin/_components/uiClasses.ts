export const ui = {
  card: 'bg-[#111113] border border-zinc-800/80 rounded-xl shadow-sm',
  subcard: 'bg-zinc-900/60 border border-zinc-800/80 rounded-lg',
  label: 'block text-xs font-medium text-zinc-400 mb-1.5',
  input:
    'w-full px-3.5 py-2.5 text-sm rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder-zinc-500 transition-colors focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50',
  textarea:
    'w-full px-3.5 py-2.5 text-sm rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder-zinc-500 leading-relaxed transition-colors focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50',
  select:
    'w-full px-3.5 py-2.5 text-sm rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-100 transition-colors focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50',
  primaryBtn:
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors shadow-sm shadow-indigo-950/50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer',
  secondaryBtn:
    'inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer',
  editIconBtn:
    'p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/80 transition-colors cursor-pointer',
  dangerIconBtn:
    'p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-50 cursor-pointer',
} as const
