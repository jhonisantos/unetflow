"use client";

import { useMemo, useState, useCallback } from "react";
import type { TaskStatus } from "@/lib/types";
import { CounterBadges } from "@/components/badges/CounterBadges";
import { KanbanColumn } from "@/components/kanban/KanbanColumn";
import { Select } from "@/components/ui/Select";
import { DndContext, DragEndEvent, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useRouter } from "next/navigation";

const columns: { key: TaskStatus; label: string }[] = [
  { key: "TODO", label: "A fazer" },
  { key: "IN_PROGRESS", label: "Em andamento" },
  { key: "DONE", label: "Concluído" },
];

export function KanbanBoard({
  initialTasks,
  supervisors,
  isAdmin,
  currentSupervisor,
}: {
  initialTasks: any[];
  supervisors: { id: string; name: string }[];
  isAdmin: boolean;
  currentSupervisor: string;
}) {
  const router = useRouter();
  const [tasks, setTasks] = useState<any[]>(initialTasks);
  const [activeCol, setActiveCol] = useState<TaskStatus>("TODO");
  const [movingError, setMovingError] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const counts = useMemo(() => {
    const c = { TODO: 0, IN_PROGRESS: 0, DONE: 0 } as Record<TaskStatus, number>;
    tasks.forEach((t) => c[t.status as TaskStatus]++);
    return c;
  }, [tasks]);

  const byStatus = useMemo(() => {
    const map: Record<TaskStatus, any[]> = { TODO: [], IN_PROGRESS: [], DONE: [] };
    tasks.forEach((t) => {
      const s = t.status as TaskStatus;
      if (map[s]) map[s].push(t);
    });
    return map;
  }, [tasks]);

  const changeStatus = useCallback(async (taskId: string, status: TaskStatus) => {
    setMovingError(null);
    // Optimistic update
    setTasks((prev) => prev.map((t) => t.id === taskId ? { ...t, status } : t));

    const res = await fetch("/api/tasks/status", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ taskId, status }),
    });

    if (!res.ok) {
      const msg = await res.text();
      setMovingError(msg || "Erro ao mover tarefa");
      // Reverter
      setTasks((prev) => prev.map((t) => t.id === taskId ? { ...t, status: t._prevStatus ?? t.status } : t));
      router.refresh();
    }
  }, [router]);

  async function onDragEnd(ev: DragEndEvent) {
    const activeId = String(ev.active.id);
    const overId = ev.over?.id ? String(ev.over.id) : null;
    if (!overId || !["TODO", "IN_PROGRESS", "DONE"].includes(overId)) return;
    const task = tasks.find((t) => t.id === activeId);
    if (!task || task.status === overId) return;
    await changeStatus(activeId, overId as TaskStatus);
  }

  function handleSupervisorChange(val: string) {
    const url = val === "__ALL__" ? "/kanban" : `/kanban?supervisor=${val}`;
    router.push(url);
  }

  const badgeItems = [
    { key: "TODO", label: "A fazer", value: counts.TODO },
    { key: "IN_PROGRESS", label: "Em andamento", value: counts.IN_PROGRESS },
    { key: "DONE", label: "Concluído", value: counts.DONE },
  ];

  return (
    <div className="space-y-3">
      {isAdmin && (
        <div className="flex items-center gap-2">
          <label className="text-sm font-semibold text-slate-600 shrink-0">Supervisor:</label>
          <Select value={currentSupervisor} onChange={(e) => handleSupervisorChange(e.target.value)} className="max-w-xs">
            <option value="__ALL__">Todos os supervisores</option>
            {supervisors.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </Select>
        </div>
      )}

      {movingError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{movingError}</div>
      )}

      <CounterBadges items={badgeItems} activeKey={activeCol} onSelect={(k) => setActiveCol(k as TaskStatus)} />

      {/* Mobile */}
      <div className="md:hidden">
        <KanbanColumn
          title={columns.find((c) => c.key === activeCol)!.label}
          status={activeCol}
          tasks={byStatus[activeCol]}
          onMove={changeStatus}
          droppable={false}
        />
      </div>

      {/* Desktop DnD */}
      <div className="hidden md:block">
        <DndContext sensors={sensors} onDragEnd={onDragEnd}>
          <div className="grid grid-cols-3 gap-3">
            {columns.map((c) => (
              <KanbanColumn key={c.key} title={c.label} status={c.key} tasks={byStatus[c.key]} onMove={changeStatus} droppable />
            ))}
          </div>
        </DndContext>
      </div>
    </div>
  );
}
