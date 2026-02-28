export default function AgendaLoading() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="flex justify-between items-start gap-3">
        <div className="space-y-1.5">
          <div className="h-7 w-24 rounded-xl bg-slate-200" />
          <div className="h-4 w-52 rounded-lg bg-slate-100" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-36 rounded-xl bg-slate-100 border border-uvBorder" />
          <div className="h-9 w-32 rounded-xl bg-slate-100 border border-uvBorder" />
          <div className="h-9 w-28 rounded-xl bg-unetOrange/20" />
        </div>
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="rounded-2xl bg-white shadow-card border border-uvBorder">
          <div className="px-4 py-3 border-b border-uvBorder">
            <div className="h-5 w-40 rounded-lg bg-slate-200" />
          </div>
          <div className="px-4 py-4 space-y-2">
            {[0, 1].map((j) => (
              <div key={j} className="h-14 rounded-xl bg-slate-100 border border-uvBorder" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
