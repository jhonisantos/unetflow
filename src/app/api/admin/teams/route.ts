import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const supabase = supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return new NextResponse("Não autenticado", { status: 401 });

  const { data: me } = await (supabase.from("profiles") as any).select("role").eq("id", auth.user.id).single();
  if (!me || me.role !== "COORDINATOR") return new NextResponse("Sem permissão", { status: 403 });

  const { name, area } = await req.json();
  if (!name || !area) return new NextResponse("Payload inválido", { status: 400 });

  const { data, error } = await (supabase.from("teams") as any)
    .insert({ name, area, created_by: auth.user.id })
    .select("id,name,area,is_active")
    .single();

  if (error) return new NextResponse(error.message, { status: 400 });
  return NextResponse.json(data);
}
