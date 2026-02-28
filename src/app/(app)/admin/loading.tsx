export default function AdminLoading() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="space-y-1">
        <div className="h-7 w-40 rounded-xl bg-slate-200" />
        <div className="h-4 w-64 rounded-lg bg-slate-100" />
      </div>
      <div className="flex gap-4 border-b border-uvBorder pb-0">
        {[0, 1, 2].map((i) => <div key={i} className="h-10 w-24 rounded-t bg-slate-100" />)}
      </div>
      <div className="rounded-2xl border border-uvBorder bg-white p-4 space-y-3">
        <div className="h-5 w-28 rounded bg-slate-200" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[0, 1, 2].map((i) => <div key={i} className="h-10 rounded-xl bg-slate-100" />)}
        </div>
        <div className="h-9 w-32 rounded-xl bg-slate-200" />
      </div>
    </div>
  );
}
