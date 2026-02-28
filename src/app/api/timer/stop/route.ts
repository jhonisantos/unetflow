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
    .eq("task_id", taskId)
    .eq("user_id", auth.user.id)
    .is("ended_at", null)
    .maybeSingle();

  if (!open?.id) return NextResponse.json({ ok: true, msg: "Sem timer aberto" });

  const endedAt = nowIso();
  const duration = Math.max(0, Math.floor((new Date(endedAt).getTime() - new Date(open.started_at).getTime()) / 1000));

  const { error } = await (supabase.from("task_time_entries") as any).update({ ended_at: endedAt, duration_seconds: duration }).eq("id", open.id);
  if (error) return new NextResponse(error.message, { status: 400 });

  return NextResponse.json({ ok: true });
}
