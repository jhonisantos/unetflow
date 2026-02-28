"use client";
import { useMemo, useState } from "react";
import dayjs from "dayjs";
import { CounterBadges } from "@/components/badges/CounterBadges";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Filter } from "lucide-react";

export function DashboardClient({
  initialMetrics,
  supervisors,
  isAdmin,
  from,
  to,
}: {
  initialMetrics: any;
  supervisors: { id: string; name: string }[];
  isAdmin: boolean;
  from: string;
  to: string;
}) {
  const [selectedSupervisor, setSelectedSupervisor] = useState<string>("__ALL__");
  const [metrics, setMetrics] = useState<any>(initialMetrics);
  const [fromDate, setFromDate] = useState(dayjs(from).format("YYYY-MM-DD"));
  const [toDate, setToDate] = useState(dayjs(to).format("YYYY-MM-DD"));
  const [loading, setLoading] = useState(false);

  const badgeItems = useMemo(
    () => [
      { key: "total", label: "Total Concluído", value: metrics?.total_done ?? 0 },
      { key: "pend", label: "Pendentes", value: metrics?.total_pending ?? 0 },
      { key: "todo", label: "A fazer", value: metrics?.total_todo ?? 0 },
      { key: "prog", label: "Em andamento", value: metrics?.total_in_progress ?? 0 },
    ],
    [metrics]
  );

  async function applyFilter() {
    setLoading(true);
    const userId = isAdmin ? (selectedSupervisor === "__ALL__" ? null : selectedSupervisor) : null;
    const res = await fetch("/api/dashboard/metrics", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        userId,
        from: new Date(fromDate).toISOString(),
        to: new Date(toDate + "T23:59:59").toISOString(),
      }),
    });
    const data = await res.json();
    setMetrics(data);
    setLoading(false);
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-bold text-slate-800">Indicadores</div>
              <div className="text-xs text-slate-500">{dayjs(fromDate).format("DD/MM/YYYY")} – {dayjs(toDate).format("DD/MM/YYYY")}</div>
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-2">
            {isAdmin && (
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-600">Supervisor</label>
                <Select value={selectedSupervisor} onChange={(e) => setSelectedSupervisor(e.target.value)} className="min-w-[180px]">
                  <option value="__ALL__">Todos</option>
                  {supervisors.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </Select>
              </div>
            )}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-600">De</label>
              <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="w-40" />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-600">Até</label>
              <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="w-40" />
            </div>
            <Button variant="secondary" onClick={applyFilter} disabled={loading} leftIcon={<Filter size={16} />}>
              {loading ? "Filtrando..." : "Filtrar"}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <CounterBadges items={badgeItems} />
      </CardContent>
    </Card>
  );
}
