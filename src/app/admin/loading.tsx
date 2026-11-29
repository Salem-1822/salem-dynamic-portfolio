export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="pb-6 border-b border-zinc-800/80 flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800" />
        <div className="space-y-2">
          <div className="h-5 w-48 rounded-md bg-zinc-900" />
          <div className="h-3.5 w-72 rounded-md bg-zinc-900/70" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-28 rounded-xl bg-[#111113] border border-zinc-800/80 p-5"
          />
        ))}
      </div>

      <div className="h-64 rounded-xl bg-[#111113] border border-zinc-800/80" />
    </div>
  )
}
