import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

function nowIso() { return new Date().toISOString(); }

export async function PATCH(req: Request) {
  const supabase = supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return new NextResponse("Não autenticado", { status: 401 });

  const { taskId, status } = await req.json();
  if (!taskId || !status) return new NextResponse("Payload inválido", { status: 400 });

  // Validação: TEAM_FOLLOWUP só pode ir para DONE se checklist completo
  if (status === "DONE") {
    const { data: task } = await (supabase.from("tasks") as any)
      .select("type,payload")
      .eq("id", taskId)
      .single();

    if (task?.type === "TEAM_FOLLOWUP" && task?.payload?.checklist_template_id) {
      const { data: required } = await (supabase.from("checklist_items") as any)
        .select("id")
        .eq("template_id", task.payload.checklist_template_id)
        .eq("is_required", true);

      if (required && required.length > 0) {
        const { data: answers } = await (supabase.from("task_checklist_answers") as any)
          .select("item_id")
          .eq("task_id", taskId);

        const answeredIds = new Set((answers ?? []).map((a: any) => a.item_id));
        const missing = required.filter((r: any) => !answeredIds.has(r.id));
        if (missing.length > 0) {
          return new NextResponse(
            `Checklist incompleto: ${missing.length} item(s) obrigatório(s) sem resposta.`,
            { status: 422 }
          );
        }
      }
    }
  }

  const { error: upErr } = await (supabase.from("tasks") as any).update({ status }).eq("id", taskId);
  if (upErr) return new NextResponse(upErr.message, { status: 400 });

  if (status === "IN_PROGRESS") {
    // Fechar timer aberto de outra tarefa
    const { data: open } = await (supabase.from("task_time_entries") as any)
      .select("id,started_at")
      .eq("user_id", auth.user.id)
      .is("ended_at", null)
      .maybeSingle();

    if (open?.id) {
      const endedAt = nowIso();
      const duration = Math.max(0, Math.floor((new Date(endedAt).getTime() - new Date(open.started_at).getTime()) / 1000));
      await (supabase.from("task_time_entries") as any).update({ ended_at: endedAt, duration_seconds: duration }).eq("id", open.id);
    }

    await (supabase.from("task_time_entries") as any).insert({ task_id: taskId, user_id: auth.user.id, started_at: nowIso() });
  }

  if (status === "DONE") {
    const { data: open } = await (supabase.from("task_time_entries") as any)
      .select("id,started_at")
      .eq("task_id", taskId)
      .eq("user_id", auth.user.id)
      .is("ended_at", null)
      .maybeSingle();

    if (open?.id) {
      const endedAt = nowIso();
      const duration = Math.max(0, Math.floor((new Date(endedAt).getTime() - new Date(open.started_at).getTime()) / 1000));
      await (supabase.from("task_time_entries") as any).update({ ended_at: endedAt, duration_seconds: duration }).eq("id", open.id);
    }
  }

  return NextResponse.json({ ok: true });
}
