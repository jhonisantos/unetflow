import { supabaseServer } from "@/lib/supabase/server";

export async function getDashboardMetrics(params: { userId: string | null; from: string; to: string }) {
  const supabase = supabaseServer();
  const { data, error } = await supabase.rpc("rpc_dashboard_metrics", {
    p_user_id: params.userId,
    p_from: params.from,
    p_to: params.to,
  } as any);
  if (error) throw error;
  return (Array.isArray(data) ? data[0] : data) as any;
}
