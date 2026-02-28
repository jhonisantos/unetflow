"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Plus, Users, Wrench, ClipboardList, Trash2, UserPlus } from "lucide-react";
import { AREA_LABELS, TASK_TYPE_LABELS, CHECKLIST_INPUT_TYPE_LABELS } from "@/lib/constants/labels";
import clsx from "clsx";

type Tab = "usuarios" | "equipes" | "checklists";

export function AdminClient({
  profiles,
  initialTeams,
  initialTemplates,
  myId,
}: {
  profiles: any[];
  initialTeams: any[];
  initialTemplates: any[];
  myId: string;
}) {
  const [tab, setTab] = useState<Tab>("usuarios");
  const [list, setList] = useState(profiles);
  const [teams, setTeams] = useState(initialTeams);
  const [templates, setTemplates] = useState(initialTemplates);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // --- Usuários ---
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [area, setArea] = useState("OPERACIONAL");
  const [role, setRole] = useState("SUPERVISOR");

  async function createUser() {
    setErr(null); setLoading(true);
    const res = await fetch("/api/admin/create-user", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name, email, password, area, role }),
    });
    setLoading(false);
    if (!res.ok) { setErr(await res.text()); return; }
    const created = await res.json();
    setList((prev) => [created, ...prev]);
    setName(""); setEmail(""); setPassword("");
  }

  async function deleteUser(id: string) {
    if (!confirm("Tem certeza que deseja excluir este usuário?")) return;
    setErr(null);
    const res = await fetch(`/api/admin/delete-user?id=${id}`, { method: "DELETE" });
    if (!res.ok) { setErr(await res.text()); return; }
    setList((prev) => prev.filter((u) => u.id !== id));
  }

  // --- Equipes ---
  const [teamName, setTeamName] = useState("");
  const [teamArea, setTeamArea] = useState("OPERACIONAL");

  async function createTeam() {
    setErr(null); setLoading(true);
    const res = await fetch("/api/admin/teams", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: teamName, area: teamArea }),
    });
    setLoading(false);
    if (!res.ok) { setErr(await res.text()); return; }
    const created = await res.json();
    setTeams((prev) => [created, ...prev]);
    setTeamName("");
  }

  // --- Checklists ---
  const [tmplName, setTmplName] = useState("");
  const [tmplArea, setTmplArea] = useState("OPERACIONAL");
  const [tmplType, setTmplType] = useState("TEAM_FOLLOWUP");
  const [selectedTmpl, setSelectedTmpl] = useState("");
  const [items, setItems] = useState<any[]>([]);
  const [itemLabel, setItemLabel] = useState("");
  const [itemType, setItemType] = useState("BOOL");
  const [itemReq, setItemReq] = useState("false");

  async function createTemplate() {
    setErr(null);
    const res = await fetch("/api/admin/checklists/templates", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: tmplName, area: tmplArea, task_type: tmplType }),
    });
    if (!res.ok) { setErr(await res.text()); return; }
    const created = await res.json();
    setTemplates((prev) => [created, ...prev]);
    setTmplName("");
  }

  async function loadItems(tid: string) {
    const res = await fetch(`/api/admin/checklists/items?templateId=${tid}`);
    setItems(await res.json() ?? []);
  }

  async function createItem() {
    if (!selectedTmpl) return;
    const res = await fetch("/api/admin/checklists/items", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ template_id: selectedTmpl, label: itemLabel, input_type: itemType, is_required: itemReq === "true", sort_order: items.length }),
    });
    if (!res.ok) { setErr(await res.text()); return; }
    setItemLabel("");
    await loadItems(selectedTmpl);
  }

  useEffect(() => { if (selectedTmpl) loadItems(selectedTmpl); }, [selectedTmpl]);

  const tabs: { key: Tab; label: string; icon: any }[] = [
    { key: "usuarios", label: "Usuários", icon: Users },
    { key: "equipes", label: "Equipes", icon: Wrench },
    { key: "checklists", label: "Checklists", icon: ClipboardList },
  ];

  return (
    <div className="space-y-4">
      <div>
        <div className="text-xl font-extrabold text-slate-800">Administração</div>
        <div className="text-sm text-slate-500">Gerencie usuários, equipes e checklists.</div>
      </div>

      {/* Tab nav */}
      <div className="flex gap-2 border-b border-uvBorder pb-0">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => { setTab(t.key); setErr(null); }}
              className={clsx(
                "inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition -mb-px",
                tab === t.key
                  ? "border-unetBlue text-unetBlue"
                  : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
              )}
            >
              <Icon size={16} />
              {t.label}
            </button>
          );
        })}
      </div>

      {err && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{err}</div>}

      {/* ====== USUÁRIOS ====== */}
      {tab === "usuarios" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-uvBorder bg-white p-4 space-y-3">
            <div className="font-extrabold text-slate-800 flex items-center gap-2"><UserPlus size={16} /> Criar usuário</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="text-sm font-semibold text-slate-700">Nome</label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome completo" />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700">E-mail</label>
                <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@empresa.com" />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700">Senha</label>
                <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700">Perfil</label>
                <Select value={role} onChange={(e) => setRole(e.target.value)}>
                  <option value="SUPERVISOR">Supervisor</option>
                  <option value="COORDINATOR">Coordenador</option>
                </Select>
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700">Área</label>
                <Select value={area} onChange={(e) => setArea(e.target.value)}>
                  <option value="OPERACIONAL">Operacional</option>
                  <option value="INFRA">Infraestrutura</option>
                </Select>
              </div>
            </div>
            <Button variant="cta" onClick={createUser} disabled={loading} leftIcon={<Plus size={16} />}>
              {loading ? "Criando..." : "Criar Usuário"}
            </Button>
          </div>

          <div className="rounded-2xl border border-uvBorder bg-white">
            <div className="px-4 py-3 border-b border-uvBorder font-bold text-slate-800">
              Usuários cadastrados ({list.length})
            </div>
            <div className="p-4 space-y-2">
              {list.length === 0 && <div className="text-sm text-slate-500">Nenhum usuário ainda.</div>}
              {list.map((u) => (
                <div key={u.id} className="rounded-xl border border-uvBorder bg-white p-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-slate-800">{u.name}</div>
                    <div className="text-xs text-slate-500">
                      {u.email}
                      {" • "}
                      <span className={u.role === "COORDINATOR" ? "text-unetBlue font-semibold" : ""}>{u.role === "COORDINATOR" ? "Coordenador" : "Supervisor"}</span>
                      {" • "}
                      {AREA_LABELS[u.area] ?? u.area ?? "—"}
                      {" • "}
                      <span className={u.is_active ? "text-green-600" : "text-red-500"}>{u.is_active ? "Ativo" : "Inativo"}</span>
                    </div>
                  </div>
                  {u.id !== myId && (
                    <button onClick={() => deleteUser(u.id)} className="shrink-0 rounded-lg p-2 text-red-400 hover:bg-red-50 hover:text-red-600 transition" title="Excluir">
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ====== EQUIPES ====== */}
      {tab === "equipes" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-uvBorder bg-white p-4 space-y-3">
            <div className="font-extrabold text-slate-800">Criar equipe</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-semibold text-slate-700">Nome da equipe</label>
                <Input value={teamName} onChange={(e) => setTeamName(e.target.value)} placeholder="Ex: Equipe Criciúma" />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700">Área</label>
                <Select value={teamArea} onChange={(e) => setTeamArea(e.target.value)}>
                  <option value="OPERACIONAL">Operacional</option>
                  <option value="INFRA">Infraestrutura</option>
                </Select>
              </div>
            </div>
            <Button variant="cta" onClick={createTeam} disabled={loading} leftIcon={<Plus size={16} />}>Criar Equipe</Button>
          </div>

          <div className="rounded-2xl border border-uvBorder bg-white">
            <div className="px-4 py-3 border-b border-uvBorder font-bold text-slate-800">Equipes ({teams.length})</div>
            <div className="p-4 space-y-2">
              {teams.length === 0 && <div className="text-sm text-slate-500">Nenhuma equipe ainda.</div>}
              {teams.map((t) => (
                <div key={t.id} className="rounded-xl border border-uvBorder bg-white p-3">
                  <div className="font-semibold text-slate-800">{t.name}</div>
                  <div className="text-xs text-slate-500">{AREA_LABELS[t.area] ?? t.area} • {t.is_active ? "Ativa" : "Inativa"}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ====== CHECKLISTS ====== */}
      {tab === "checklists" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-uvBorder bg-white p-4 space-y-3">
            <div className="font-extrabold text-slate-800">Criar template de checklist</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="text-sm font-semibold text-slate-700">Nome</label>
                <Input value={tmplName} onChange={(e) => setTmplName(e.target.value)} placeholder="Ex: Acompanhamento padrão" />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700">Área</label>
                <Select value={tmplArea} onChange={(e) => setTmplArea(e.target.value)}>
                  <option value="OPERACIONAL">Operacional</option>
                  <option value="INFRA">Infraestrutura</option>
                </Select>
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700">Tipo de tarefa</label>
                <Select value={tmplType} onChange={(e) => setTmplType(e.target.value)}>
                  <option value="TEAM_FOLLOWUP">Acompanhamento de Equipe</option>
                </Select>
              </div>
            </div>
            <Button variant="cta" onClick={createTemplate} leftIcon={<Plus size={16} />}>Criar Template</Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="rounded-2xl border border-uvBorder bg-white">
              <div className="px-4 py-3 border-b border-uvBorder font-bold text-slate-800">Templates</div>
              <div className="p-4 space-y-2">
                {templates.length === 0 && <div className="text-sm text-slate-500">Nenhum template ainda.</div>}
                {templates.map((t) => (
                  <button key={t.id} onClick={() => setSelectedTmpl(t.id)}
                    className={clsx("w-full text-left rounded-xl border px-3 py-2 transition",
                      selectedTmpl === t.id ? "border-unetBlue bg-unetBlue/10" : "border-uvBorder bg-white hover:bg-slate-50")}>
                    <div className="font-semibold text-slate-800">{t.name}</div>
                    <div className="text-xs text-slate-500">{AREA_LABELS[t.area] ?? t.area} • {TASK_TYPE_LABELS[t.task_type] ?? t.task_type}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-uvBorder bg-white">
              <div className="px-4 py-3 border-b border-uvBorder font-bold text-slate-800">Itens do template selecionado</div>
              <div className="p-4 space-y-3">
                {!selectedTmpl && <div className="text-sm text-slate-500">Selecione um template à esquerda.</div>}
                {selectedTmpl && (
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
                            {CHECKLIST_INPUT_TYPE_LABELS[it.input_type] ?? it.input_type} • {it.is_required ? "Obrigatório" : "Opcional"}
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
      )}
    </div>
  );
}
