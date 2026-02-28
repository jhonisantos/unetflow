export type UserRole = "COORDINATOR" | "SUPERVISOR";
export type UserArea = "OPERACIONAL" | "INFRA";

export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";
export type TaskType = "MEETING" | "TEAM_FOLLOWUP" | "FEEDBACK" | "KPI_ANALYSIS" | "TRAINING" | "ONBOARDING";

export type Profile = {
  id: string;
  name: string;
  email: string | null;
  role: UserRole;
  area: UserArea | null;
  is_active: boolean;
};

export type ChecklistItem = {
  id: string;
  template_id: string;
  label: string;
  input_type: "BOOL" | "TEXT" | "NUMBER" | "RATING";
  is_required: boolean;
  sort_order: number;
};

export type Task = {
  id: string;
  type: TaskType;
  status: TaskStatus;
  scheduled_at: string;
  scheduled_end: string | null;
  assigned_to: string;
  created_by: string;
  area: UserArea;
  team_id: string | null;
  title: string;
  notes: string | null;
  payload: Record<string, unknown>;
};
