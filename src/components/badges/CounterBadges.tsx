import clsx from "clsx";

export function CounterBadges({
  items,
  activeKey,
  onSelect,
}: {
  items: { key: string; label: string; value: number }[];
  activeKey?: string;
  onSelect?: (key: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((it) => {
        const active = activeKey === it.key;
        return (
          <button
            key={it.key}
            type="button"
            onClick={() => onSelect?.(it.key)}
            className={clsx(
              "inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition",
              active ? "border-unetBlue bg-unetBlue/10 text-unetBlue" : "border-uvBorder bg-white text-uvText hover:bg-slate-50"
            )}
          >
            <span>{it.label}</span>
            <span className={clsx("rounded-lg px-2 py-0.5 text-xs font-bold", active ? "bg-unetBlue text-white" : "bg-slate-100 text-slate-700")}>
              {it.value}
            </span>
          </button>
        );
      })}
    </div>
  );
}
