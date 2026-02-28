"use client";

import { useEffect, useMemo, useState } from "react";
import type { ChecklistItem, Profile, Task, TaskType, UserArea } from "@/lib/types";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Save, RefreshCw, CheckCircle, Lock } from "lucide-react";
import dayjs from "dayjs";
import { ChecklistRenderer } from "@/components/tasks/checklists/ChecklistRenderer";
import { useRouter } from "next/navigation";

const taskTypeOptions: { value: TaskType; label: string }[] = [
  { value: "MEETING", label: "Reunião" },
  { value: "TEAM_FOLLOWUP", label: "Acompanhamento de Equipe" },
  { value: "FEEDBACK", label: "Feedback com a Equipe" },
  { value: "KPI_ANALYSIS", label: "Análise de Indicadores" },
  { value: "TRAINING", label: "Treinamento" },
  { value: "ONBOARDING", label: "Onboarding" },
];

export function TaskForm({
  mode,
  me,
  supervisors,
  teams,
  task,
  checklistTemplates,
  checklistItems,
  initialAnswers,
}: {
  mode: "create" | "edit";
  me: Profile;
  supervisors: Profile[];
  teams: { id: string; name: string; area: string }[];
  task?: Task;
  checklistTemplates: { id: string; name: string }[];
  checklistItems: ChecklistItem[];
  initialAnswers: Record<string, any>;
}) {
  const router = useRouter();
  const isAdmin = me.role === "COORDINATOR";
  const taskStatus = (task as any)?.status ?? "TODO";
  // Campos de preenchimento só liberam quando IN_PROGRESS ou DONE
  const isEditable = mode === "create" ? false : (taskStatus === "IN_PROGRESS" || taskStatus === "DONE");
  const isLocked = mode === "edit" && !isEditable;

  const [title, setTitle] = useState(task?.title ?? "");
  const [type, setType] = useState<TaskType>(task?.type ?? "MEETING");
  const [scheduledAt, setScheduledAt] = useState(
    task ? dayjs(task.scheduled_at).format("YYYY-MM-DDTHH:mm") : dayjs().add(30, "minute").format("YYYY-MM-DDTHH:mm")
  );
  const [scheduledEnd, setScheduledEnd] = useState(
    task?.scheduled_end ? dayjs(task.scheduled_end).format("YYYY-MM-DDTHH:mm") : ""
  );
  const [assignedTo, setAssignedTo] = useState(task?.assigned_to ?? me.id);
  const [area, setArea] = useState<UserArea>((task?.area as any) ?? (me.area ?? "OPERACIONAL"));
  const [notes, setNotes] = useState(task?.notes ?? "");
  const [teamId, setTeamId] = useState<string>(task?.team_id ?? "");
  const [checklistTemplateId, setChecklistTemplateId] = useState<string>((task?.payload as any)?.checklist_template_id ?? "");
  const [answers, setAnswers] = useState<Record<string, any>>(initialAnswers ?? {});
  const [payload, setPayload] = useState<any>(task?.payload ?? {});
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const teamsForArea = useMemo(() => teams.filter((t) => t.area === area), [teams, area]);

  useEffect(() => {
    if (!isAdmin && me.area) setArea(me.area);
    if (!isAdmin) setAssignedTo(me.id);
  }, [isAdmin, me]);

  useEffect(() => {
    setPayload((p: any) => ({ ...p, checklist_template_id: checklistTemplateId || undefined }));
  }, [checklistTemplateId]);

  function setPayloadField(key: string, value: any) {
    setPayload((p: any) => ({ ...p, [key]: value }));
  }

  async function save(finalize = false) {
    setErr(null);
    setSaving(true);

    const body: any = {
      id: task?.id,
      title,
      type,
      scheduled_at: new Date(scheduledAt).toISOString(),
      scheduled_end: scheduledEnd ? new Date(scheduledEnd).toISOString() : null,
      assigned_to: assignedTo,
      area,
      team_id: teamId || null,
      notes: notes || null,
      payload,
      answers,
    };

    if (finalize) body.status = "DONE";

    const url = mode === "create" ? "/api/tasks/create" : "/api/tasks/update";
    const method = mode === "create" ? "POST" : "PATCH";

    const res = await fetch(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    setSaving(false);

    if (!res.ok) {
      const t = await res.text();
      setErr(t || "Erro ao salvar");
      return;
    }

    if (mode === "create") {
      const data = await res.json();
      window.location.href = `/tasks/${data.id}`;
    } else {
      router.refresh();
    }
  }

  return (
    <div className="space-y-3">
      {err && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{err}</div>}

      {/* Campos de agendamento - sempre visíveis */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="text-sm font-semibold text-slate-700">Título</label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Reunião com diretoria" disabled={mode === "edit"} />
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">Tipo</label>
          <Select value={type} onChange={(e) => setType(e.target.value as TaskType)} disabled={mode === "edit"}>
            {taskTypeOptions.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </Select>
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">Início (data/hora)</label>
          <Input type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} disabled={mode === "edit"} />
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">Previsão de término</label>
          <Input type="datetime-local" value={scheduledEnd} onChange={(e) => setScheduledEnd(e.target.value)} disabled={mode === "edit"} />
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">Área</label>
          <Select value={area} onChange={(e) => setArea(e.target.value as any)} disabled={mode === "edit" || (!isAdmin && !!me.area)}>
            <option value="OPERACIONAL">Operacional</option>
            <option value="INFRA">Infraestrutura</option>
          </Select>
        </div>

        {isAdmin && (
          <div>
            <label className="text-sm font-semibold text-slate-700">Atribuir para</label>
            <Select value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} disabled={mode === "edit"}>
              <option value={me.id}>Eu (Coordenador)</option>
              {supervisors.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </Select>
          </div>
        )}

        {(type === "TEAM_FOLLOWUP" || type === "FEEDBACK") && (
          <div>
            <label className="text-sm font-semibold text-slate-700">Equipe</label>
            <Select value={teamId} onChange={(e) => setTeamId(e.target.value)} disabled={mode === "edit"}>
              <option value="">Selecione</option>
              {teamsForArea.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </Select>
          </div>
        )}
      </div>

      {/* Campos de execução - bloqueados até IN_PROGRESS */}
      {mode === "edit" && (
        <div className={`rounded-2xl border p-4 space-y-3 transition ${isEditable ? "border-uvBorder bg-white" : "border-dashed border-slate-300 bg-slate-50"}`}>
          <div className="flex items-center gap-2">
            {isLocked ? (
              <>
                <Lock size={15} className="text-slate-400" />
                <span className="text-sm font-extrabold text-slate-400">Campos de execução — disponíveis ao iniciar a tarefa</span>
              </>
            ) : (
              <span className="text-sm font-extrabold text-slate-800">Campos de execução</span>
            )}
          </div>

          {isLocked ? (
            <div className="text-xs text-slate-400 italic">Mova a tarefa para &quot;Em andamento&quot; no Kanban para liberar o preenchimento.</div>
          ) : (
            <>
              {type === "MEETING" && (
                <>
                  <div>
                    <label className="text-sm font-semibold text-slate-700">Assunto da reunião</label>
                    <Input value={payload.subject ?? ""} onChange={(e) => setPayloadField("subject", e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-700">Ata da reunião</label>
                    <Textarea rows={6} value={payload.minutes ?? ""} onChange={(e) => setPayloadField("minutes", e.target.value)} />
                  </div>
                </>
              )}

              {type === "TEAM_FOLLOWUP" && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-semibold text-slate-700">IQI</label>
                      <Input value={payload.iqi ?? ""} onChange={(e) => setPayloadField("iqi", e.target.value)} />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-slate-700">Checklist</label>
                      <Select value={checklistTemplateId} onChange={(e) => { setChecklistTemplateId(e.target.value); setAnswers({}); }}>
                        <option value="">Selecione</option>
                        {checklistTemplates.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </Select>
                    </div>
                  </div>
                  {checklistTemplateId && checklistItems.length > 0 && (
                    <ChecklistRenderer items={checklistItems} value={answers} onChange={setAnswers} />
                  )}
                  <div>
                    <label className="text-sm font-semibold text-slate-700">Detalhes do acompanhamento</label>
                    <Textarea rows={4} value={payload.details ?? ""} onChange={(e) => setPayloadField("details", e.target.value)} />
                  </div>
                </>
              )}

              {type === "FEEDBACK" && (
                <>
                  <div>
                    <label className="text-sm font-semibold text-slate-700">Equipe/Pessoa</label>
                    <Input value={payload.target ?? ""} onChange={(e) => setPayloadField("target", e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-700">Pontos abordados</label>
                    <Textarea rows={4} value={payload.points ?? ""} onChange={(e) => setPayloadField("points", e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-700">Próximas ações / Plano</label>
                    <Textarea rows={4} value={payload.next_actions ?? ""} onChange={(e) => setPayloadField("next_actions", e.target.value)} />
                  </div>
                </>
              )}

              {type === "KPI_ANALYSIS" && (
                <>
                  <div>
                    <label className="text-sm font-semibold text-slate-700">Indicador</label>
                    <Input value={payload.kpi ?? ""} onChange={(e) => setPayloadField("kpi", e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-700">Conclusão</label>
                    <Textarea rows={5} value={payload.conclusion ?? ""} onChange={(e) => setPayloadField("conclusion", e.target.value)} />
                  </div>
                </>
              )}

              {type === "TRAINING" && (
                <>
                  <div>
                    <label className="text-sm font-semibold text-slate-700">Tema</label>
                    <Input value={payload.topic ?? ""} onChange={(e) => setPayloadField("topic", e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-700">Detalhes</label>
                    <Textarea rows={5} value={payload.details ?? ""} onChange={(e) => setPayloadField("details", e.target.value)} />
                  </div>
                </>
              )}

              {type === "ONBOARDING" && (
                <>
                  <div>
                    <label className="text-sm font-semibold text-slate-700">Nome do colaborador/equipe</label>
                    <Input value={payload.name ?? ""} onChange={(e) => setPayloadField("name", e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-700">Observações</label>
                    <Textarea rows={5} value={payload.notes ?? ""} onChange={(e) => setPayloadField("notes", e.target.value)} />
                  </div>
                </>
              )}

              <div>
                <label className="text-sm font-semibold text-slate-700">Observações gerais</label>
                <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
            </>
          )}
        </div>
      )}

      {/* Botões */}
      <div className="flex items-center justify-end gap-2">
        {mode === "create" && (
          <Button variant="cta" onClick={() => save(false)} disabled={saving} leftIcon={<Save size={16} />}>
            {saving ? "Salvando..." : "Criar Tarefa"}
          </Button>
        )}

        {mode === "edit" && isEditable && taskStatus !== "DONE" && (
          <>
            <Button variant="secondary" onClick={() => save(false)} disabled={saving} leftIcon={<RefreshCw size={16} />}>
              {saving ? "Salvando..." : "Atualizar"}
            </Button>
            <Button variant="cta" onClick={() => save(true)} disabled={saving} leftIcon={<CheckCircle size={16} />}>
              {saving ? "Finalizando..." : "Finalizar Tarefa"}
            </Button>
          </>
        )}

        {mode === "edit" && taskStatus === "DONE" && isEditable && (
          <Button variant="secondary" onClick={() => save(false)} disabled={saving} leftIcon={<RefreshCw size={16} />}>
            {saving ? "Salvando..." : "Atualizar Registro"}
          </Button>
        )}
      </div>
    </div>
  );
}
