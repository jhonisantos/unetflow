import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const templateId = searchParams.get("templateId");
  if (!templateId) return new NextResponse("templateId obrigatório", { status: 400 });

  const supabase = supabaseServer();
  const { data, error } = await (supabase.from("checklist_items") as any)
    .select("id,template_id,label,input_type,is_required,sort_order")
    .eq("template_id", templateId)
    .order("sort_order", { ascending: true });

  if (error) return new NextResponse(error.message, { status: 400 });
  return NextResponse.json(data ?? []);
}

export async function POST(req: Request) {
  const supabase = supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return new NextResponse("Não autenticado", { status: 401 });

  const { data: me } = await (supabase.from("profiles") as any).select("role").eq("id", auth.user.id).single();
  if (!me || me.role !== "COORDINATOR") return new NextResponse("Sem permissão", { status: 403 });

  const { template_id, label, input_type, is_required, sort_order } = await req.json();
  if (!template_id || !label || !input_type) return new NextResponse("Payload inválido", { status: 400 });

  const { data, error } = await (supabase.from("checklist_items") as any)
    .insert({ template_id, label, input_type, is_required: !!is_required, sort_order: sort_order ?? 0 })
    .select("id,template_id,label,input_type,is_required,sort_order")
    .single();

  if (error) return new NextResponse(error.message, { status: 400 });
  return NextResponse.json(data);
}
