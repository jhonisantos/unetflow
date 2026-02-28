"use client";

import { useState } from "react";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Plus, List, CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { TASK_TYPE_LABELS, TASK_STATUS_LABELS, AREA_LABELS } from "@/lib/constants/labels";
import clsx from "clsx";

dayjs.locale("pt-br");

type View = "list" | "calendar";

export function AgendaClient({
  tasks,
  supervisors,
  isAdmin,
  currentSupervisor,
  initialView,
}: {
  tasks: any[];
  supervisors: { id: string; name: string }[];
  isAdmin: boolean;
  currentSupervisor: string;
  initialView: View;
}) {
  const router = useRouter();
  const [view, setView] = useState<View>(initialView);
  const [calMonth, setCalMonth] = useState(dayjs().startOf("month"));

  function handleSupervisorChange(val: string) {
    const sp = new URLSearchParams({ view });
    if (val !== "__ALL__") sp.set("supervisor", val);
    router.push(`/agenda?${sp.toString()}`);
  }

  function toggleView(v: View) {
    setView(v);
    const sp = new URLSearchParams();
    sp.set("view", v);
    if (currentSupervisor !== "__ALL__") sp.set("supervisor", currentSupervisor);
    router.replace(`/agenda?${sp.toString()}`);
  }

  const statusColor = (status: string) =>
    status === "DONE" ? "text-green-600" : status === "IN_PROGRESS" ? "text-unetOrange" : "text-slate-400";

  return (
    <div className="space-y-4">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="text-xl font-extrabold text-slate-800">Agenda</div>
          <div className="text-sm text-slate-500">Visualize e gerencie suas atividades</div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {isAdmin && (
            <Select value={currentSupervisor} onChange={(e) => handleSupervisorChange(e.target.value)} className="min-w-[180px]">
              <option value="__ALL__">Todos os supervisores</option>
              {supervisors.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
          )}
          <div className="flex items-center rounded-xl border border-uvBorder bg-white overflow-hidden">
            <button onClick={() => toggleView("list")}
              className={clsx("px-3 py-2 text-sm font-medium flex items-center gap-1.5 transition",
                view === "list" ? "bg-unetBlue text-white" : "text-slate-600 hover:bg-slate-50")}>
              <List size={15} /> Lista
            </button>
            <button onClick={() => toggleView("calendar")}
              className={clsx("px-3 py-2 text-sm font-medium flex items-center gap-1.5 transition border-l border-uvBorder",
                view === "calendar" ? "bg-unetBlue text-white" : "text-slate-600 hover:bg-slate-50")}>
              <CalendarDays size={15} /> Calendário
            </button>
          </div>
          <Link href="/tasks/new">
            <Button variant="cta" leftIcon={<Plus size={15} />}>Nova Tarefa</Button>
          </Link>
        </div>
      </div>

      {/* LIST VIEW */}
      {view === "list" && <ListView tasks={tasks} isAdmin={isAdmin} statusColor={statusColor} />}

      {/* CALENDAR VIEW */}
      {view === "calendar" && (
        <CalendarView tasks={tasks} calMonth={calMonth} setCalMonth={setCalMonth} statusColor={statusColor} />
      )}
    </div>
  );
}

function ListView({ tasks, isAdmin, statusColor }: { tasks: any[]; isAdmin: boolean; statusColor: (s: string) => string }) {
  const grouped: Record<string, any[]> = {};
  for (const t of tasks) {
    const day = dayjs(t.scheduled_at).format("YYYY-MM-DD");
    grouped[day] = grouped[day] ?? [];
    grouped[day].push(t);
  }
  const days = Object.keys(grouped).sort();

  if (days.length === 0) {
    return (
      <Card>
        <CardContent>
          <div className="text-sm text-slate-500 py-4 text-center">Nenhuma tarefa encontrada.</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {days.map((d) => (
        <Card key={d}>
          <CardHeader>
            <div className="font-bold text-slate-800 capitalize">{dayjs(d).format("dddd, DD/MM/YYYY")}</div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {grouped[d].map((t) => (
                <Link key={t.id} href={`/tasks/${t.id}`}
                  className={clsx("block rounded-xl border border-uvBorder bg-white p-3 hover:bg-slate-50 transition",
                    t.status === "DONE" && "opacity-70")}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className={clsx("font-semibold text-slate-800 truncate", t.status === "DONE" && "line-through decoration-slate-400")}>
                        {t.title}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap gap-1.5">
                        <span>{dayjs(t.scheduled_at).format("HH:mm")}</span>
                        <span>•</span>
                        <span>{TASK_TYPE_LABELS[t.type] ?? t.type}</span>
                        <span>•</span>
                        <span className={statusColor(t.status)}>{TASK_STATUS_LABELS[t.status] ?? t.status}</span>
                        {isAdmin && t.profiles?.name && (
                          <>
                            <span>•</span>
                            <span className="text-unetBlue font-medium">{t.profiles.name}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0 text-xs font-bold text-slate-400">{AREA_LABELS[t.area] ?? t.area}</div>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function CalendarView({
  tasks,
  calMonth,
  setCalMonth,
  statusColor,
}: {
  tasks: any[];
  calMonth: dayjs.Dayjs;
  setCalMonth: (d: dayjs.Dayjs) => void;
  statusColor: (s: string) => string;
}) {
  const startOfMonth = calMonth.startOf("month");
  const endOfMonth = calMonth.endOf("month");
  const startDay = startOfMonth.day(); // 0=dom
  const daysInMonth = calMonth.daysInMonth();

  const tasksByDay: Record<string, any[]> = {};
  for (const t of tasks) {
    const d = dayjs(t.scheduled_at).format("YYYY-MM-DD");
    if (!tasksByDay[d]) tasksByDay[d] = [];
    tasksByDay[d].push(t);
  }

  const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const cells: (number | null)[] = [...Array(startDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  while (cells.length % 7 !== 0) cells.push(null);

  const today = dayjs().format("YYYY-MM-DD");

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="font-bold text-slate-800 capitalize">{calMonth.format("MMMM YYYY")}</div>
          <div className="flex items-center gap-2">
            <button onClick={() => setCalMonth(calMonth.subtract(1, "month"))}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 transition">
              <ChevronLeft size={18} />
            </button>
            <button onClick={() => setCalMonth(dayjs().startOf("month"))}
              className="rounded-lg px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 border border-uvBorder transition">
              Hoje
            </button>
            <button onClick={() => setCalMonth(calMonth.add(1, "month"))}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 transition">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-px bg-uvBorder rounded-xl overflow-hidden border border-uvBorder">
          {weekDays.map((d) => (
            <div key={d} className="bg-slate-50 px-2 py-1.5 text-center text-xs font-bold text-slate-500">{d}</div>
          ))}
          {cells.map((day, i) => {
            if (!day) return <div key={`e-${i}`} className="bg-white min-h-[80px]" />;
            const dateKey = calMonth.date(day).format("YYYY-MM-DD");
            const dayTasks = tasksByDay[dateKey] ?? [];
            const isToday = dateKey === today;

            return (
              <div key={dateKey} className={clsx("bg-white min-h-[80px] p-1.5 space-y-1", isToday && "bg-blue-50/50")}>
                <div className={clsx("text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full",
                  isToday ? "bg-unetBlue text-white" : "text-slate-500")}>
                  {day}
                </div>
                <div className="space-y-0.5">
                  {dayTasks.slice(0, 3).map((t) => (
                    <Link key={t.id} href={`/tasks/${t.id}`}
                      className={clsx("block rounded px-1 py-0.5 text-xs leading-tight truncate transition",
                        t.status === "DONE"
                          ? "bg-green-50 text-green-700 line-through decoration-green-400"
                          : t.status === "IN_PROGRESS"
                          ? "bg-orange-50 text-orange-700"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200")}>
                      {dayjs(t.scheduled_at).format("HH:mm")} {t.title}
                    </Link>
                  ))}
                  {dayTasks.length > 3 && (
                    <div className="text-xs text-slate-400 pl-1">+{dayTasks.length - 3} mais</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
