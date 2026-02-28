import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const supabase = supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return new NextResponse("Não autenticado", { status: 401 });

  const { data: me } = await (supabase.from("profiles") as any).select("role").eq("id", auth.user.id).single();
  if (!me || me.role !== "COORDINATOR") return new NextResponse("Sem permissão", { status: 403 });

  const { name, email, password, area } = await req.json();
  if (!name || !email || !password || !area) return new NextResponse("Payload inválido", { status: 400 });

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) return new NextResponse("Falta SUPABASE_SERVICE_ROLE_KEY", { status: 500 });

  const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceKey);

  const { data: created, error } = await admin.auth.admin.createUser({
    email, password, email_confirm: true,
  });
  if (error || !created.user) return new NextResponse(error?.message ?? "Erro criando user", { status: 400 });

  const { error: pErr } = await (admin.from("profiles") as any).insert({
    id: created.user.id,
    name,
    email,
    role: "SUPERVISOR",
    area,
    is_active: true,
  });
  if (pErr) return new NextResponse(pErr.message, { status: 400 });

  return NextResponse.json({ id: created.user.id, name, email, area });
}
