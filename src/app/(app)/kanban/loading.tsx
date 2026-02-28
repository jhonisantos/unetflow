export default function KanbanLoading() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-2">
          <div className="h-7 w-28 rounded-xl bg-slate-200" />
          <div className="h-4 w-52 rounded-lg bg-slate-100" />
        </div>
        <div className="h-9 w-36 rounded-xl bg-slate-200" />
      </div>

      <div className="flex flex-wrap gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-9 w-32 rounded-xl bg-slate-100 border border-uvBorder" />
        ))}
      </div>

      <div className="hidden md:grid grid-cols-3 gap-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-2xl border border-uvBorder bg-white/40 p-3 min-h-[60vh]">
            <div className="mb-3 h-5 w-24 rounded-lg bg-slate-200" />
            <div className="space-y-2">
              {[0, 1, 2].map((j) => (
                <div key={j} className="h-16 rounded-xl bg-slate-100 border border-uvBorder" />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="md:hidden rounded-2xl border border-uvBorder bg-white/40 p-3 min-h-[50vh]">
        <div className="mb-3 h-5 w-24 rounded-lg bg-slate-200" />
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 rounded-xl bg-slate-100 border border-uvBorder" />
          ))}
        </div>
      </div>
    </div>
  );
}
