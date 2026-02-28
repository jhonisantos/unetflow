export const dynamic = "force-dynamic";

import { listTasks, listSupervisors } from "@/lib/queries/tasks";
import { getMyProfile } from "@/lib/auth/role";
import { KanbanBoard } from "@/components/kanban/KanbanBoard";

export default async function KanbanPage({ searchParams }: { searchParams: { supervisor?: string } }) {
  const me = await getMyProfile();
  if (!me) return null;

  const supervisors = me.role === "COORDINATOR" ? await listSupervisors() : [];
  const filterUserId = me.role === "COORDINATOR"
    ? (searchParams.supervisor && searchParams.supervisor !== "__ALL__" ? searchParams.supervisor : null)
    : me.id;

  const tasks = await listTasks(filterUserId);

  return (
    <div className="space-y-4">
      <div>
        <div className="text-xl font-extrabold text-slate-800">Kanban</div>
        <div className="text-sm text-slate-500">Arraste no desktop. No celular, use as abas.</div>
      </div>
      <KanbanBoard
        initialTasks={tasks}
        supervisors={supervisors}
        isAdmin={me.role === "COORDINATOR"}
        currentSupervisor={searchParams.supervisor ?? "__ALL__"}
      />
    </div>
  );
}
