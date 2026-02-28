"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Plus } from "lucide-react";
import { AREA_LABELS } from "@/lib/constants/labels";

export function TeamsAdminClient({ initialTeams }: { initialTeams: any[] }) {
  const [list, setList] = useState<any[]>(initialTeams ?? []);
  const [name, setName] = useState("");
  const [area, setArea] = useState("OPERACIONAL");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function create() {
    setErr(null);
    setLoading(true);
    const res = await fetch("/api/admin/teams", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name, area }),
    });
    setLoading(false);

    if (!res.ok) {
      setErr(await res.text());
      return;
    }

    const created = await res.json();
    setList((prev) => [created, ...prev]);
    setName("");
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="text-sm font-semibold text-slate-700">Nome da equipe</label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Equipe Criciúma" />
        </div>
        <div>
          <label className="text-sm font-semibold text-slate-700">Área</label>
          <Select value={area} onChange={(e) => setArea(e.target.value)}>
            <option value="OPERACIONAL">Operacional</option>
            <option value="INFRA">Infraestrutura</option>
          </Select>
        </div>
      </div>

      {err && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{err}</div>}

      <Button variant="cta" onClick={create} disabled={loading} leftIcon={<Plus size={16} />}>
        {loading ? "Criando..." : "Criar Equipe"}
      </Button>

      <div className="rounded-2xl border border-uvBorder bg-white">
        <div className="px-4 py-3 border-b border-uvBorder font-bold text-slate-800">Equipes cadastradas</div>
        <div className="p-4 space-y-2">
          {list.length === 0 && <div className="text-sm text-slate-600">Nenhuma equipe ainda.</div>}
          {list.map((t) => (
            <div key={t.id} className="rounded-xl border border-uvBorder bg-white p-3">
              <div className="font-semibold text-slate-800">{t.name}</div>
              <div className="text-xs text-slate-500">
                {AREA_LABELS[t.area] ?? t.area} • {t.is_active ? "Ativa" : "Inativa"}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
