"use client";

import type { ChecklistItem } from "@/lib/types";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";

export function ChecklistRenderer({
  items,
  value,
  onChange,
}: {
  items: ChecklistItem[];
  value: Record<string, any>;
  onChange: (next: Record<string, any>) => void;
}) {
  function set(itemId: string, v: any) {
    onChange({ ...value, [itemId]: v });
  }

  return (
    <div className="rounded-xl border border-uvBorder bg-slate-50 p-3 space-y-2">
      <div className="text-sm font-bold text-slate-800">Checklist</div>
      {items.map((it) => (
        <div key={it.id} className="rounded-xl border border-uvBorder bg-white p-3">
          <div className="text-sm font-semibold text-slate-800">{it.label}{it.is_required ? " *" : ""}</div>
          <div className="mt-2">
            {it.input_type === "BOOL" && (
              <Select value={value[it.id] ?? ""} onChange={(e) => set(it.id, e.target.value === "true" ? true : e.target.value === "false" ? false : null)}>
                <option value="">Selecione</option>
                <option value="true">Sim</option>
                <option value="false">Não</option>
              </Select>
            )}
            {it.input_type === "TEXT" && <Textarea rows={3} value={value[it.id] ?? ""} onChange={(e) => set(it.id, e.target.value)} />}
            {it.input_type === "NUMBER" && <Input type="number" value={value[it.id] ?? ""} onChange={(e) => set(it.id, e.target.value === "" ? "" : Number(e.target.value))} />}
            {it.input_type === "RATING" && (
              <Select value={value[it.id] ?? ""} onChange={(e) => set(it.id, e.target.value === "" ? "" : Number(e.target.value))}>
                <option value="">Selecione</option>
                {[1,2,3,4,5].map((n) => <option key={n} value={n}>{n}</option>)}
              </Select>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
