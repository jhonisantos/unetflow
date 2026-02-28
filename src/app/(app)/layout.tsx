import { redirect } from "next/navigation";
import { requireAuth, getMyProfile } from "@/lib/auth/role";
import { Header } from "@/components/layout/Header";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAuth();
  if (!user) redirect("/login");

  const profile = await getMyProfile();
  if (!profile) redirect("/login");

  return (
    <div className="min-h-screen bg-uvBg">
      <Header profile={profile} />
      <main className="mx-auto max-w-6xl px-3 sm:px-4 py-4">{children}</main>
    </div>
  );
}
