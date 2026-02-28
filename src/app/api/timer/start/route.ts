import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

function nowIso() { return new Date().toISOString(); }

export async function POST(req: Request) {
  const supabase = supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return new NextResponse("Não autenticado", { status: 401 });

  const { taskId } = await req.json();
  if (!taskId) return new NextResponse("taskId obrigatório", { status: 400 });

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

  const { error } = await (supabase.from("task_time_entries") as any).insert({
    task_id: taskId,
    user_id: auth.user.id,
    started_at: nowIso(),
  });
  if (error) return new NextResponse(error.message, { status: 400 });

  await (supabase.from("tasks") as any).update({ status: "IN_PROGRESS" }).eq("id", taskId);

  return NextResponse.json({ ok: true });
}
