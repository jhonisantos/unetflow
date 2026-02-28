import { supabaseServer } from "@/lib/supabase/server";
import type { Task } from "@/lib/types";

export async function listTasks(assignedTo?: string | null) {
  const supabase = supabaseServer();
  let q = supabase
    .from("tasks")
    .select("id,type,status,scheduled_at,scheduled_end,assigned_to,created_by,area,team_id,title,notes,payload,profiles!tasks_assigned_to_fkey(id,name,email)")
    .order("scheduled_at", { ascending: true });
  if (assignedTo) q = q.eq("assigned_to", assignedTo);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as any[];
}

export async function listTasksWithTime() {
  const supabase = supabaseServer();
  const { data, error } = await supabase
    .from("tasks")
    .select("id,type,status,scheduled_at,scheduled_end,assigned_to,created_by,area,team_id,title,notes,payload,profiles!tasks_assigned_to_fkey(id,name),task_time_entries(duration_seconds,ended_at)")
    .order("scheduled_at", { ascending: true });
  if (error) throw error;
  return (data ?? []).map((t: any) => ({
    ...t,
    total_seconds: (t.task_time_entries ?? []).reduce((s: number, e: any) => s + (e.duration_seconds ?? 0), 0),
  }));
}

export async function getTaskById(id: string) {
  const supabase = supabaseServer();
  const { data, error } = await supabase
    .from("tasks")
    .select("id,type,status,scheduled_at,scheduled_end,assigned_to,created_by,area,team_id,title,notes,payload,profiles!tasks_assigned_to_fkey(id,name,email)")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data as any;
}

export async function listTeams() {
  const supabase = supabaseServer();
  const { data, error } = await supabase
    .from("teams")
    .select("id,name,area,is_active")
    .eq("is_active", true)
    .order("name", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function listSupervisors() {
  const supabase = supabaseServer();
  const { data, error } = await supabase
    .from("profiles")
    .select("id,name,email,role,area,is_active")
    .eq("role", "SUPERVISOR")
    .order("name", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function listAllProfiles() {
  const supabase = supabaseServer();
  const { data, error } = await supabase
    .from("profiles")
    .select("id,name,email,role,area,is_active")
    .order("name", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function listChecklistTemplates(area: string, taskType: string) {
  const supabase = supabaseServer();
  const { data, error } = await supabase
    .from("checklist_templates")
    .select("id,name,area,task_type,is_active")
    .eq("is_active", true)
    .eq("area", area)
    .eq("task_type", taskType)
    .order("name", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function listChecklistItems(templateId: string) {
  const supabase = supabaseServer();
  const { data, error } = await supabase
    .from("checklist_items")
    .select("id,template_id,label,input_type,is_required,sort_order")
    .eq("template_id", templateId)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function listChecklistAnswers(taskId: string) {
  const supabase = supabaseServer();
  const { data, error } = await supabase
    .from("task_checklist_answers")
    .select("task_id,item_id,value_bool,value_text,value_number,answered_by,answered_at")
    .eq("task_id", taskId);
  if (error) throw error;
  return data ?? [];
}

export async function listTimeEntries(taskId: string) {
  const supabase = supabaseServer();
  const { data, error } = await supabase
    .from("task_time_entries")
    .select("id,task_id,user_id,started_at,ended_at,duration_seconds,created_at")
    .eq("task_id", taskId)
    .order("started_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}
