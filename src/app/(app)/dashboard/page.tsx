export const dynamic = "force-dynamic";

import dayjs from "dayjs";
import { getMyProfile } from "@/lib/auth/role";
import { getDashboardMetrics } from "@/lib/queries/dashboard";
import { listSupervisors, listTasksWithTime } from "@/lib/queries/tasks";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { secondsToHms } from "@/lib/utils/time";
import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { TASK_TYPE_LABELS, TASK_STATUS_LABELS } from "@/lib/constants/labels";
import Link from "next/link";
import clsx from "clsx";

export default async function DashboardPage() {
  const profile = await getMyProfile();
  if (!profile) return null;

  const to = dayjs().endOf("day").toISOString();
  const from = dayjs().subtract(30, "day").startOf("day").toISOString();

  const supervisors = profile.role === "COORDINATOR" ? await listSupervisors() : [];
  const metrics = await getDashboardMetrics({ userId: null, from, to });
  const tasks = await listTasksWithTime();

  const recentTasks = tasks
    .filter((t) => t.status === "IN_PROGRESS" || t.status === "DONE")
    .sort((a, b) => dayjs(b.scheduled_at).diff(dayjs(a.scheduled_at)))
    .slice(0, 10);

  return (
    <div className="space-y-4">
      <div>
        <div className="text-xl font-extrabold text-slate-800">Dashboard</div>
        <div className="text-sm text-slate-500">Indicadores e atividades recentes</div>
      </div>

      <DashboardClient
        initialMetrics={metrics}
        supervisors={supervisors}
        isAdmin={profile.role === "COORDINATOR"}
        from={from}
        to={to}
      />

      <Card>
        <CardHeader>
          <div className="font-bold text-slate-800">Tempo médio por tipo</div>
          <div className="text-xs text-slate-500">Baseado no somatório dos cronômetros</div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.entries(metrics?.avg_seconds_by_type ?? {}).map(([k, v]) => (
              <div key={k} className="rounded-xl border border-uvBorder bg-white p-3">
                <div className="text-xs text-slate-500">{TASK_TYPE_LABELS[k] ?? k}</div>
                <div className="text-lg font-extrabold text-slate-800">{secondsToHms(Number(v))}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {recentTasks.length > 0 && (
        <Card>
          <CardHeader>
            <div className="font-bold text-slate-800">Tarefas recentes com tempo</div>
            <div className="text-xs text-slate-500">Tempo de execução registrado</div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {recentTasks.map((t) => {
                const statusBadge = t.status === "DONE"
                  ? "bg-green-100 text-green-700"
                  : "bg-orange-100 text-orange-700";
                return (
                  <Link key={t.id} href={`/tasks/${t.id}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-uvBorder bg-white p-3 hover:bg-slate-50 transition">
                    <div className="min-w-0">
                      <div className={clsx("font-semibold text-slate-800 truncate", t.status === "DONE" && "line-through decoration-slate-300")}>
                        {t.title}
                      </div>
                      <div className="text-xs text-slate-500">
                        {TASK_TYPE_LABELS[t.type] ?? t.type}
                        {profile.role === "COORDINATOR" && t.profiles?.name && ` • ${t.profiles.name}`}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {t.total_seconds > 0 && (
                        <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded-lg">
                          ⏱ {secondsToHms(t.total_seconds)}
                        </span>
                      )}
                      <span className={clsx("text-xs font-semibold px-2 py-1 rounded-lg", statusBadge)}>
                        {TASK_STATUS_LABELS[t.status] ?? t.status}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
