export const dynamic = "force-dynamic";

import { getMyProfile } from "@/lib/auth/role";
import { listSupervisors, listTeams } from "@/lib/queries/tasks";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { TaskForm } from "@/components/tasks/TaskForm";

export default async function NewTaskPage() {
  const me = await getMyProfile();
  if (!me) return null;

  const supervisors = me.role === "COORDINATOR" ? await listSupervisors() : [];
  const teams = await listTeams();

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="text-lg font-extrabold text-slate-800">Nova Tarefa</div>
          <div className="text-sm text-slate-500">Preencha os dados de agendamento. Os campos de execução serão liberados ao iniciar.</div>
        </CardHeader>
        <CardContent>
          <TaskForm
            mode="create"
            me={me as any}
            supervisors={supervisors as any}
            teams={teams as any}
            checklistTemplates={[]}
            checklistItems={[]}
            initialAnswers={{}}
          />
        </CardContent>
      </Card>
    </div>
  );
}
