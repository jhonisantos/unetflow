import dayjs from "dayjs";
import { getMyProfile } from "@/lib/auth/role";
import { getTaskById, listTeams, listSupervisors, listChecklistTemplates, listChecklistItems, listChecklistAnswers, listTimeEntries } from "@/lib/queries/tasks";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { TaskForm } from "@/components/tasks/TaskForm";
import { TimerButton } from "@/components/tasks/TimerButton";
import { secondsToHms } from "@/lib/utils/time";
import { TASK_TYPE_LABELS, TASK_STATUS_LABELS, AREA_LABELS } from "@/lib/constants/labels";

export const dynamic = "force-dynamic";

export default async function TaskDetailPage({ params }: { params: { id: string } }) {
  const me = await getMyProfile();
  if (!me) return null;

  const task = await getTaskById(params.id);
  const teams = await listTeams();
  const supervisors = me.role === "COORDINATOR" ? await listSupervisors() : [];

  const checklistTemplateId = task.payload?.checklist_template_id as string | undefined;
  const checklistTemplates = await listChecklistTemplates(task.area, task.type);
  const checklistItems = checklistTemplateId ? await listChecklistItems(checklistTemplateId) : [];

  const answersRows = await listChecklistAnswers(task.id);
  const initialAnswers: Record<string, any> = {};
  for (const r of answersRows as any[]) {
    if (r.value_bool !== null) initialAnswers[r.item_id] = r.value_bool;
    else if (r.value_text !== null) initialAnswers[r.item_id] = r.value_text;
    else if (r.value_number !== null) initialAnswers[r.item_id] = Number(r.value_number);
  }

  const timeEntries = await listTimeEntries(task.id);
  const hasRunning = (timeEntries as any[]).some((e) => !e.ended_at && e.user_id === me.id);
  const totalSeconds = (timeEntries as any[]).reduce((acc, e) => acc + (e.duration_seconds ?? 0), 0);

  const statusLabel = TASK_STATUS_LABELS[task.status] ?? task.status;
  const typeLabel = TASK_TYPE_LABELS[task.type] ?? task.type;
  const areaLabel = AREA_LABELS[task.area] ?? task.area;
  const supervisorName = (task as any).profiles?.name ?? "—";

  const statusColor =
    task.status === "DONE"
      ? "text-green-600 font-semibold"
      : task.status === "IN_PROGRESS"
      ? "text-unetOrange font-semibold"
      : "text-slate-500";

  const statusBadge =
    task.status === "DONE"
      ? "bg-green-100 text-green-700 border-green-200"
      : task.status === "IN_PROGRESS"
      ? "bg-orange-100 text-unetOrange border-orange-200"
      : "bg-slate-100 text-slate-600 border-slate-200";

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div className="space-y-1">
              <div className="text-lg font-extrabold text-slate-800">{task.title}</div>
              <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
                <span>{dayjs(task.scheduled_at).format("DD/MM/YYYY HH:mm")}</span>
                <span>•</span>
                <span>{typeLabel}</span>
                <span>•</span>
                <span>{areaLabel}</span>
                {me.role === "COORDINATOR" && (
                  <>
                    <span>•</span>
                    <span className="font-medium text-unetBlue">{supervisorName}</span>
                  </>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-xs font-semibold ${statusBadge}`}>
                  {statusLabel}
                </span>
                {totalSeconds > 0 && (
                  <span className="text-xs text-slate-500">
                    ⏱ Tempo total: <b className="text-slate-700">{secondsToHms(totalSeconds)}</b>
                  </span>
                )}
              </div>
            </div>
            <TimerButton taskId={task.id} hasRunning={hasRunning} taskStatus={task.status} />
          </div>
        </CardHeader>
        <CardContent>
          <TaskForm
            mode="edit"
            me={me as any}
            supervisors={supervisors as any}
            teams={teams as any}
            task={task as any}
            checklistTemplates={checklistTemplates as any}
            checklistItems={checklistItems as any}
            initialAnswers={initialAnswers}
          />
        </CardContent>
      </Card>

      {(timeEntries as any[]).length > 0 && (
        <Card>
          <CardHeader>
            <div className="font-extrabold text-slate-800">Histórico de tempo</div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {(timeEntries as any[]).map((e) => (
                <div key={e.id} className="rounded-xl border border-uvBorder bg-white p-3 text-sm">
                  <div className="font-semibold text-slate-800">
                    {dayjs(e.started_at).format("DD/MM HH:mm")}
                    {" → "}
                    {e.ended_at ? dayjs(e.ended_at).format("DD/MM HH:mm") : (
                      <span className="text-unetOrange">em andamento...</span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500">
                    Duração: <b>{secondsToHms(e.duration_seconds ?? 0)}</b>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
