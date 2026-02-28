export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { getMyProfile } from "@/lib/auth/role";
import { listAllProfiles } from "@/lib/queries/tasks";
import { supabaseServer } from "@/lib/supabase/server";
import { AdminClient } from "@/components/admin/AdminClient";

export default async function AdminPage() {
  const me = await getMyProfile();
  if (!me) return null;
  if (me.role !== "COORDINATOR") redirect("/dashboard");

  const supabase = supabaseServer();

  const profiles = await listAllProfiles();

  const { data: teams } = await supabase
    .from("teams")
    .select("id,name,area,is_active")
    .order("name");

  const { data: templates } = await supabase
    .from("checklist_templates")
    .select("id,name,area,task_type,is_active")
    .order("created_at", { ascending: false });

  return (
    <AdminClient
      profiles={profiles ?? []}
      initialTeams={teams ?? []}
      initialTemplates={templates ?? []}
      myId={me.id}
    />
  );
}
