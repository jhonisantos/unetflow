export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            tasks: {
                Row: {
                    id: string
                    type: "MEETING" | "TEAM_FOLLOWUP" | "FEEDBACK" | "KPI_ANALYSIS" | "TRAINING" | "ONBOARDING"
                    status: "TODO" | "IN_PROGRESS" | "DONE"
                    scheduled_at: string
                    scheduled_end: string | null
                    assigned_to: string
                    created_by: string
                    area: "OPERACIONAL" | "INFRA"
                    team_id: string | null
                    title: string
                    notes: string | null
                    payload: Json
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id?: string
                    type: "MEETING" | "TEAM_FOLLOWUP" | "FEEDBACK" | "KPI_ANALYSIS" | "TRAINING" | "ONBOARDING"
                    status?: "TODO" | "IN_PROGRESS" | "DONE"
                    scheduled_at: string
                    scheduled_end?: string | null
                    assigned_to: string
                    created_by: string
                    area: "OPERACIONAL" | "INFRA"
                    team_id?: string | null
                    title: string
                    notes?: string | null
                    payload?: Json
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    type?: "MEETING" | "TEAM_FOLLOWUP" | "FEEDBACK" | "KPI_ANALYSIS" | "TRAINING" | "ONBOARDING"
                    status?: "TODO" | "IN_PROGRESS" | "DONE"
                    scheduled_at?: string
                    scheduled_end?: string | null
                    assigned_to?: string
                    created_by?: string
                    area?: "OPERACIONAL" | "INFRA"
                    team_id?: string | null
                    title?: string
                    notes?: string | null
                    payload?: Json
                    created_at?: string
                    updated_at?: string
                }
            }
            task_checklist_answers: {
                Row: {
                    task_id: string
                    item_id: string
                    value_bool: boolean | null
                    value_text: string | null
                    value_number: number | null
                    answered_by: string | null
                    answered_at: string | null
                }
                Insert: {
                    task_id: string
                    item_id: string
                    value_bool?: boolean | null
                    value_text?: string | null
                    value_number?: number | null
                    answered_by?: string | null
                    answered_at?: string | null
                }
                Update: {
                    task_id?: string
                    item_id?: string
                    value_bool?: boolean | null
                    value_text?: string | null
                    value_number?: number | null
                    answered_by?: string | null
                    answered_at?: string | null
                }
            }
        }
    }
}
