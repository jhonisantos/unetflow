export default function NewTaskLoading() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="rounded-2xl bg-white shadow-card border border-uvBorder">
        <div className="px-4 py-3 border-b border-uvBorder space-y-1">
          <div className="h-6 w-32 rounded-lg bg-slate-200" />
          <div className="h-4 w-64 rounded-lg bg-slate-100" />
        </div>
        <div className="px-4 py-4 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="space-y-1">
                <div className="h-4 w-20 rounded bg-slate-100" />
                <div className="h-10 w-full rounded-xl bg-slate-100 border border-uvBorder" />
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-uvBorder bg-white p-4 space-y-3">
            <div className="h-5 w-32 rounded-lg bg-slate-200" />
            {[0, 1].map((i) => (
              <div key={i} className="space-y-1">
                <div className="h-4 w-24 rounded bg-slate-100" />
                <div className="h-10 w-full rounded-xl bg-slate-100 border border-uvBorder" />
              </div>
            ))}
          </div>
          <div className="flex justify-end">
            <div className="h-9 w-28 rounded-xl bg-slate-200" />
          </div>
        </div>
      </div>
    </div>
  );
}
