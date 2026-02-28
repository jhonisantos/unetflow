"use client";

import type { TaskStatus } from "@/lib/types";
import Link from "next/link";
import { SortableContext, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useDroppable } from "@dnd-kit/core";
import clsx from "clsx";
import dayjs from "dayjs";
import { Button } from "@/components/ui/Button";
import { Play, Check, ArrowRight, Clock } from "lucide-react";
import { TASK_TYPE_LABELS } from "@/lib/constants/labels";
import { secondsToHms } from "@/lib/utils/time";

function TaskCard({ task, draggable, onMove }: { task: any; draggable: boolean; onMove: (id: string, status: TaskStatus) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
  const style = draggable ? { transform: CSS.Transform.toString(transform), transition } : undefined;

  const totalSeconds = (task.task_time_entries ?? []).reduce((s: number, e: any) => s + (e.duration_seconds ?? 0), 0);

  const cardContent = (
    <div className={clsx(
      "rounded-xl border border-uvBorder bg-white p-3 shadow-sm",
      task.status === "DONE" && "opacity-75",
      draggable && "hover:bg-slate-50 cursor-grab active:cursor-grabbing",
      isDragging && "opacity-50 shadow-lg scale-[1.02]"
    )}>
      <div className={clsx("font-semibold text-slate-800 leading-snug", task.status === "DONE" && "line-through decoration-slate-300")}>
        {task.title}
      </div>
      <div className="text-xs text-slate-500 mt-1 space-y-0.5">
        <div>{dayjs(task.scheduled_at).format("DD/MM HH:mm")} • {TASK_TYPE_LABELS[task.type] ?? task.type}</div>
        {task.profiles?.name && <div className="text-unetBlue font-medium">{task.profiles.name}</div>}
        {totalSeconds > 0 && (
          <div className="flex items-center gap-1 text-slate-400">
            <Clock size={11} />
            <span className="font-mono">{secondsToHms(totalSeconds)}</span>
          </div>
        )}
      </div>

      {!draggable && (
        <div className="mt-2 flex gap-1.5 flex-wrap">
          {task.status !== "IN_PROGRESS" && task.status !== "DONE" && (
            <Button variant="secondary" className="px-2 py-1 text-xs" onClick={(e) => { e.preventDefault(); onMove(task.id, "IN_PROGRESS"); }} leftIcon={<Play size={12} />}>
              Iniciar
            </Button>
          )}
          {task.status === "IN_PROGRESS" && (
            <Button variant="secondary" className="px-2 py-1 text-xs" onClick={(e) => { e.preventDefault(); onMove(task.id, "DONE"); }} leftIcon={<Check size={12} />}>
              Concluir
            </Button>
          )}
          <Link href={`/tasks/${task.id}`} className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-unetBlue hover:underline">
            Abrir <ArrowRight size={13} />
          </Link>
        </div>
      )}
    </div>
  );

  if (draggable) {
    return (
      <Link href={`/tasks/${task.id}`} ref={setNodeRef as any} style={style} {...attributes} {...listeners} className="block">
        {cardContent}
      </Link>
    );
  }
  return <div>{cardContent}</div>;
}

export function KanbanColumn({
  title, status, tasks, onMove, droppable,
}: {
  title: string;
  status: TaskStatus;
  tasks: any[];
  onMove: (id: string, status: TaskStatus) => void;
  droppable: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  const colColor = status === "DONE" ? "border-l-4 border-l-green-400" : status === "IN_PROGRESS" ? "border-l-4 border-l-unetOrange" : "border-l-4 border-l-slate-300";

  return (
    <div
      ref={droppable ? setNodeRef : undefined}
      className={clsx("rounded-2xl border border-uvBorder bg-white/40 p-3 min-h-[60vh] transition", colColor, droppable && isOver && "ring-2 ring-unetBlue/40 bg-unetBlue/5")}
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="font-extrabold text-slate-800">{title}</div>
        <div className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600">{tasks.length}</div>
      </div>

      {droppable ? (
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {tasks.map((t) => <TaskCard key={t.id} task={t} draggable onMove={onMove} />)}
          </div>
        </SortableContext>
      ) : (
        <div className="space-y-2">
          {tasks.map((t) => <TaskCard key={t.id} task={t} draggable={false} onMove={onMove} />)}
        </div>
      )}
    </div>
  );
}
