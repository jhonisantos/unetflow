import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { z } from "zod";

export const runtime = "edge";

const createTaskSchema = z.object({
  title: z.string().min(1),
  type: z.enum(["MEETING", "TEAM_FOLLOWUP", "FEEDBACK", "KPI_ANALYSIS", "TRAINING", "ONBOARDING"]),
  scheduled_at: z.string(),
  assigned_to: z.string().uuid(),
  area: z.enum(["OPERACIONAL", "INFRA"]),
  team_id: z.string().uuid().nullable().optional(),
  notes: z.string().nullable().optional(),
  payload: z.record(z.unknown()).optional(),
  answers: z.record(z.union([z.boolean(), z.number(), z.string()]).nullable()).optional(),
});

export async function POST(req: Request) {
  const supabase = supabaseServer();
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) return new NextResponse("Não autenticado", { status: 401 });

  try {
    const body = await req.json();
    const parsed = createTaskSchema.parse(body);

    const { data: created, error } = await (supabase.from("tasks") as any)
      .insert({
        title: parsed.title,
        type: parsed.type,
        scheduled_at: parsed.scheduled_at,
        assigned_to: parsed.assigned_to,
        area: parsed.area,
        team_id: parsed.team_id ?? null,
        notes: parsed.notes ?? null,
        payload: (parsed.payload as any) ?? {},
        created_by: auth.user.id,
      })
      .select("id")
      .single();

    if (error) return new NextResponse(error.message, { status: 400 });

    if (parsed.answers && created) {
      const rows = Object.entries(parsed.answers).map(([itemId, v]) => {
        const base: any = {
          task_id: (created as any).id,
          item_id: itemId,
          answered_by: auth.user.id,
          answered_at: new Date().toISOString()
        };
        if (typeof v === "boolean") base.value_bool = v;
        else if (typeof v === "number") base.value_number = v;
        else if (typeof v === "string") base.value_text = v;
        return base;
      });
      if (rows.length) await (supabase.from("task_checklist_answers") as any).upsert(rows);
    }

    return NextResponse.json({ id: (created as any).id });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
