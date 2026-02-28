"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Plus } from "lucide-react";
import { AREA_LABELS, TASK_TYPE_LABELS, CHECKLIST_INPUT_TYPE_LABELS } from "@/lib/constants/labels";

type Template = { id: string; name: string; area: string; task_type: string; is_active: boolean };

export function ChecklistsAdminClient({ initialTemplates }: { initialTemplates: Template[] }) {
  const [templates, setTemplates] = useState<Template[]>(initialTemplates ?? []);
  const [name, setName] = useState("");
  const [area, setArea] = useState("OPERACIONAL");
  const [taskType, setTaskType] = useState("TEAM_FOLLOWUP");
  const [err, setErr] = useState<string | null>(null);

  const [selected, setSelected] = useState<string>("");
  const [items, setItems] = useState<any[]>([]);
  const [itemLabel, setItemLabel] = useState("");
  const [itemType, setItemType] = useState("BOOL");
  const [itemReq, setItemReq] = useState("false");

  async function createTemplate() {
    setErr(null);
    const res = await fetch("/api/admin/checklists/templates", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name, area, task_type: taskType }),
    });
    if (!res.ok) return setErr(await res.text());
    const created = await res.json();
    setTemplates((prev) => [created, ...prev]);
    setName("");
  }

  async function loadItems(templateId: string) {
    const res = await fetch(`/api/admin/checklists/items?templateId=${templateId}`);
    const data = await res.json();
    setItems(data ?? []);
  }

  async function createItem() {
    if (!selected) return;
    const res = await fetch("/api/admin/checklists/items", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        template_id: selected,
        label: itemLabel,
        input_type: itemType,
        is_required: itemReq === "true",
        sort_order: items.length,
      }),
    });
    if (!res.ok) return setErr(await res.text());
    setItemLabel("");
    await loadItems(selected);
  }

  useEffect(() => {
    if (selected) loadItems(selected);
  }, [selected]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-uvBorder bg-white p-4 space-y-3">
        <div className="font-extrabold text-slate-800">Criar template de checklist</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="text-sm font-semibold text-slate-700">Nome</label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Acompanhamento padrão" />
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-700">Área</label>
            <Select value={area} onChange={(e) => setArea(e.target.value)}>
              <option value="OPERACIONAL">Operacional</option>
              <option value="INFRA">Infraestrutura</option>
            </Select>
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-700">Tipo de tarefa</label>
            <Select value={taskType} onChange={(e) => setTaskType(e.target.value)}>
              <option value="TEAM_FOLLOWUP">Acompanhamento de Equipe</option>
            </Select>
          </div>
        </div>

        {err && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{err}</div>}

        <Button variant="cta" onClick={createTemplate} leftIcon={<Plus size={16} />}>Criar Template</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="rounded-2xl border border-uvBorder bg-white">
          <div className="px-4 py-3 border-b border-uvBorder font-bold text-slate-800">Templates cadastrados</div>
          <div className="p-4 space-y-2">
            {templates.length === 0 && <div className="text-sm text-slate-600">Nenhum template ainda.</div>}
            {templates.map((t) => (
              <button
                key={t.id}
                onClick={() => setSelected(t.id)}
                className={`w-full text-left rounded-xl border px-3 py-2 transition ${selected === t.id ? "border-unetBlue bg-unetBlue/10" : "border-uvBorder bg-white hover:bg-slate-50"}`}
              >
                <div className="font-semibold text-slate-800">{t.name}</div>
                <div className="text-xs text-slate-500">
                  {AREA_LABELS[t.area] ?? t.area} • {TASK_TYPE_LABELS[t.task_type] ?? t.task_type}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-uvBorder bg-white">
          <div className="px-4 py-3 border-b border-uvBorder font-bold text-slate-800">Itens do template</div>
          <div className="p-4 space-y-3">
            {!selected && <div className="text-sm text-slate-600">Selecione um template à esquerda.</div>}

            {selected && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  <Input value={itemLabel} onChange={(e) => setItemLabel(e.target.value)} placeholder="Nome do item" />
                  <Select value={itemType} onChange={(e) => setItemType(e.target.value)}>
                    <option value="BOOL">Sim/Não</option>
                    <option value="TEXT">Texto</option>
                    <option value="NUMBER">Número</option>
                    <option value="RATING">Nota 1-5</option>
                  </Select>
                  <Select value={itemReq} onChange={(e) => setItemReq(e.target.value)}>
                    <option value="false">Opcional</option>
                    <option value="true">Obrigatório</option>
                  </Select>
                </div>
                <Button variant="cta" onClick={createItem} leftIcon={<Plus size={16} />}>Adicionar Item</Button>

                <div className="space-y-2">
                  {items.map((it) => (
                    <div key={it.id} className="rounded-xl border border-uvBorder bg-white p-3">
                      <div className="font-semibold text-slate-800">{it.label}</div>
                      <div className="text-xs text-slate-500">
                        {CHECKLIST_INPUT_TYPE_LABELS[it.input_type] ?? it.input_type}
                        {" • "}
                        {it.is_required ? "Obrigatório" : "Opcional"}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
