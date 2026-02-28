"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { LayoutDashboard, Columns3, CalendarDays, Settings, LogOut, Plus } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import type { Profile } from "@/lib/types";
import { AREA_LABELS } from "@/lib/constants/labels";

const navBase = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/agenda", label: "Agenda", icon: CalendarDays },
  { href: "/kanban", label: "Kanban", icon: Columns3 },
];

export function Header({ profile }: { profile: Profile }) {
  const pathname = usePathname();
  const supabase = supabaseBrowser();
  const isAdmin = profile.role === "COORDINATOR";

  async function signOut() {
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  const allNav = [
    ...navBase,
    ...(isAdmin ? [{ href: "/admin", label: "Admin", icon: Settings }] : []),
  ];

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-uvBorder">
      <div className="mx-auto max-w-6xl px-3 sm:px-4">
        <div className="flex h-14 items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="font-extrabold tracking-tight text-slate-800 shrink-0">
              <span className="text-unetBlue">unet</span><span className="text-slate-500">flow</span>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {allNav.map((n) => {
                const active = pathname === n.href || (n.href !== "/dashboard" && pathname.startsWith(n.href));
                const Icon = n.icon;
                return (
                  <Link key={n.href} href={n.href}
                    className={clsx("inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition",
                      active ? "bg-unetBlue/10 text-unetBlue" : "text-slate-600 hover:bg-slate-100")}>
                    <Icon size={15} />{n.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/tasks/new" className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-unetOrange px-3 py-2 text-sm font-semibold text-white hover:opacity-90 transition">
              <Plus size={15} /> Nova Tarefa
            </Link>

            <div className="hidden sm:flex flex-col items-end">
              <div className="text-sm font-semibold text-slate-800">{profile.name}</div>
              <div className="text-xs text-slate-500">
                {profile.role === "COORDINATOR" ? "Coordenador" : "Supervisor"}
                {profile.area ? ` • ${AREA_LABELS[profile.area] ?? profile.area}` : ""}
              </div>
            </div>

            <button onClick={signOut}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 transition"
              title="Sair">
              <LogOut size={15} />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        <nav className="md:hidden pb-3 flex gap-2 overflow-x-auto no-scrollbar">
          {allNav.map((n) => {
            const active = pathname === n.href || (n.href !== "/dashboard" && pathname.startsWith(n.href));
            const Icon = n.icon;
            return (
              <Link key={n.href} href={n.href}
                className={clsx("shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition border",
                  active ? "border-unetBlue bg-unetBlue/10 text-unetBlue" : "border-uvBorder bg-white text-slate-600")}>
                <Icon size={15} />{n.label}
              </Link>
            );
          })}
          <Link href="/tasks/new"
            className="shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold bg-unetOrange text-white">
            <Plus size={15} /> Nova
          </Link>
        </nav>
      </div>
    </header>
  );
}
