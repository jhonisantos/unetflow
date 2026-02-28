export default function DashboardLoading() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="space-y-1">
        <div className="h-7 w-32 rounded-xl bg-slate-200" />
        <div className="h-4 w-72 rounded-lg bg-slate-100" />
      </div>

      <div className="rounded-2xl bg-white shadow-card border border-uvBorder">
        <div className="px-4 py-3 border-b border-uvBorder flex items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="h-5 w-28 rounded-lg bg-slate-200" />
            <div className="h-4 w-40 rounded-lg bg-slate-100" />
          </div>
          <div className="h-9 w-48 rounded-xl bg-slate-100" />
        </div>
        <div className="px-4 py-4 flex flex-wrap gap-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-9 w-36 rounded-xl bg-slate-100 border border-uvBorder" />
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white shadow-card border border-uvBorder">
        <div className="px-4 py-3 border-b border-uvBorder space-y-1">
          <div className="h-5 w-44 rounded-lg bg-slate-200" />
          <div className="h-4 w-64 rounded-lg bg-slate-100" />
        </div>
        <div className="px-4 py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="rounded-xl border border-uvBorder bg-white p-3 space-y-2">
              <div className="h-3 w-28 rounded bg-slate-100" />
              <div className="h-7 w-20 rounded-lg bg-slate-200" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
