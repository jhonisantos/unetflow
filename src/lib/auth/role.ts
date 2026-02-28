import { supabaseServer } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export async function getSessionUser() {
  const supabase = supabaseServer();
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

export async function getMyProfile(): Promise<Profile | null> {
  const supabase = supabaseServer();
  const user = await getSessionUser();
  if (!user) return null;
  const { data, error } = await supabase
    .from("profiles")
    .select("id,name,email,role,area,is_active")
    .eq("id", user.id)
    .single();
  if (error) return null;
  return data as Profile;
}

export async function requireAuth() {
  const user = await getSessionUser();
  return user;
}
