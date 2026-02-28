"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Plus } from "lucide-react";
import { AREA_LABELS } from "@/lib/constants/labels";

export function SupervisorAdminClient({ initialSupervisors }: { initialSupervisors: any[] }) {
  const [list, setList] = useState<any[]>(initialSupervisors ?? []);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [area, setArea] = useState("OPERACIONAL");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function create() {
    setErr(null);
    setLoading(true);
    const res = await fetch("/api/admin/create-supervisor", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name, email, password, area }),
    });
    setLoading(false);

    if (!res.ok) {
      setErr(await res.text());
      return;
    }

    const created = await res.json();
    setList((prev) => [{ ...created }, ...prev]);
    setName("");
    setEmail("");
    setPassword("");
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="text-sm font-semibold text-slate-700">Nome</label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Ana Souza" />
        </div>
        <div>
          <label className="text-sm font-semibold text-slate-700">E-mail</label>
          <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ana@empresa.com" />
        </div>
        <div>
          <label className="text-sm font-semibold text-slate-700">Senha inicial</label>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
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
        {loading ? "Criando..." : "Criar Supervisor"}
      </Button>

      <div className="rounded-2xl border border-uvBorder bg-white">
        <div className="px-4 py-3 border-b border-uvBorder font-bold text-slate-800">Supervisores cadastrados</div>
        <div className="p-4 space-y-2">
          {list.length === 0 && <div className="text-sm text-slate-600">Nenhum supervisor ainda.</div>}
          {list.map((s) => (
            <div key={s.id} className="rounded-xl border border-uvBorder bg-white p-3">
              <div className="font-semibold text-slate-800">{s.name}</div>
              <div className="text-xs text-slate-500">
                {s.email} • {AREA_LABELS[s.area] ?? s.area}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
