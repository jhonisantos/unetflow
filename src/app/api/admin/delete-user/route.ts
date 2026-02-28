import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase/server";

export async function DELETE(req: Request) {
  const supabase = supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return new NextResponse("Não autenticado", { status: 401 });

  const { data: me } = await (supabase.from("profiles") as any).select("role").eq("id", auth.user.id).single();
  if (!me || me.role !== "COORDINATOR") return new NextResponse("Sem permissão", { status: 403 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return new NextResponse("id obrigatório", { status: 400 });
  if (id === auth.user.id) return new NextResponse("Não é possível excluir a si mesmo", { status: 400 });

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) return new NextResponse("Falta SUPABASE_SERVICE_ROLE_KEY", { status: 500 });

  const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceKey);
  await (admin.from("profiles") as any).update({ is_active: false }).eq("id", id);
  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) return new NextResponse(error.message, { status: 400 });

  return NextResponse.json({ ok: true });
}
