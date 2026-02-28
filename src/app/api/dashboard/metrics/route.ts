import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const { userId, from, to } = await req.json();
  const supabase = supabaseServer();
  const { data, error } = await supabase.rpc("rpc_dashboard_metrics", {
    p_user_id: userId,
    p_from: from,
    p_to: to,
  } as any);
  if (error) return new NextResponse(error.message, { status: 400 });
  const row = Array.isArray(data) ? data[0] : data;
  return NextResponse.json(row ?? {});
}
