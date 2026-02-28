export const dynamic = "force-dynamic";

import dayjs from "dayjs";
import "dayjs/locale/pt-br";
import { listTasks, listSupervisors } from "@/lib/queries/tasks";
import { getMyProfile } from "@/lib/auth/role";
import { AgendaClient } from "@/components/agenda/AgendaClient";

dayjs.locale("pt-br");

export default async function AgendaPage({ searchParams }: { searchParams: { supervisor?: string; view?: string } }) {
  const me = await getMyProfile();
  if (!me) return null;

  const supervisors = me.role === "COORDINATOR" ? await listSupervisors() : [];
  const filterUserId = me.role === "COORDINATOR"
    ? (searchParams.supervisor && searchParams.supervisor !== "__ALL__" ? searchParams.supervisor : null)
    : me.id;

  const tasks = await listTasks(filterUserId);

  return (
    <AgendaClient
      tasks={tasks}
      supervisors={supervisors}
      isAdmin={me.role === "COORDINATOR"}
      currentSupervisor={searchParams.supervisor ?? "__ALL__"}
      initialView={(searchParams.view as "list" | "calendar") ?? "list"}
    />
  );
}
