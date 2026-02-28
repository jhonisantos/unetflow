import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

export async function PATCH(req: Request) {
  const supabase = supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return new NextResponse("Não autenticado", { status: 401 });

  const body = await req.json();
  const { id, title, type, scheduled_at, scheduled_end, assigned_to, area, team_id, notes, payload, answers, status } = body;

  const updateData: any = { notes, payload: payload ?? {} };
  // Só atualiza campos de agendamento se fornecidos
  if (title) updateData.title = title;
  if (type) updateData.type = type;
  if (scheduled_at) updateData.scheduled_at = scheduled_at;
  if (scheduled_end !== undefined) updateData.scheduled_end = scheduled_end;
  if (assigned_to) updateData.assigned_to = assigned_to;
  if (area) updateData.area = area;
  if (team_id !== undefined) updateData.team_id = team_id;
  if (status) updateData.status = status;

  // Validação de checklist para finalizar
  if (status === "DONE") {
    const { data: task } = await (supabase.from("tasks") as any).select("type,payload").eq("id", id).single();
    if (task?.type === "TEAM_FOLLOWUP" && task?.payload?.checklist_template_id) {
      const { data: required } = await (supabase.from("checklist_items") as any)
        .select("id")
        .eq("template_id", task.payload.checklist_template_id)
        .eq("is_required", true);

      if (required && required.length > 0) {
        const allAnswers = { ...(answers ?? {}) };
        const answeredFromDb = await (supabase.from("task_checklist_answers") as any)
          .select("item_id")
          .eq("task_id", id);
        const answeredIds = new Set([
          ...Object.keys(allAnswers).filter((k) => allAnswers[k] !== "" && allAnswers[k] !== null),
          ...((answeredFromDb.data ?? []).map((a: any) => a.item_id)),
        ]);
        const missing = required.filter((r: any) => !answeredIds.has(r.id));
        if (missing.length > 0) {
          return new NextResponse(
            `Checklist incompleto: preencha todos os ${missing.length} item(s) obrigatório(s) antes de finalizar.`,
            { status: 422 }
          );
        }
      }
    }

    // Fechar timer ao finalizar
    const { data: open } = await (supabase.from("task_time_entries") as any)
      .select("id,started_at")
      .eq("task_id", id)
      .eq("user_id", auth.user.id)
      .is("ended_at", null)
      .maybeSingle();

    if (open?.id) {
      const endedAt = new Date().toISOString();
      const duration = Math.max(0, Math.floor((new Date(endedAt).getTime() - new Date(open.started_at).getTime()) / 1000));
      await (supabase.from("task_time_entries") as any).update({ ended_at: endedAt, duration_seconds: duration }).eq("id", open.id);
    }
  }

  const { error } = await (supabase.from("tasks") as any).update(updateData).eq("id", id);
  if (error) return new NextResponse(error.message, { status: 400 });

  if (answers && typeof answers === "object") {
    const rows = Object.entries(answers).map(([itemId, v]) => {
      const base: any = { task_id: id, item_id: itemId, answered_by: auth.user.id, answered_at: new Date().toISOString() };
      if (typeof v === "boolean") base.value_bool = v;
      else if (typeof v === "number") base.value_number = v;
      else if (typeof v === "string") base.value_text = v;
      else base.value_text = v == null ? null : String(v);
      return base;
    });
    if (rows.length) await (supabase.from("task_checklist_answers") as any).upsert(rows, { onConflict: "task_id,item_id" });
  }

  return NextResponse.json({ id });
}
