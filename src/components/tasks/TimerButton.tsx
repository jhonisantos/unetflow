"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Pause, Play } from "lucide-react";

export function TimerButton({
  taskId,
  hasRunning,
  taskStatus,
}: {
  taskId: string;
  hasRunning: boolean;
  taskStatus: string;
}) {
  const [running, setRunning] = useState(hasRunning);
  const [loading, setLoading] = useState(false);

  if (taskStatus === "DONE") return null;
  if (taskStatus === "TODO") return null;

  async function start() {
    setLoading(true);
    const res = await fetch("/api/timer/start", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ taskId }) });
    setLoading(false);
    if (res.ok) setRunning(true);
  }

  async function stop() {
    setLoading(true);
    const res = await fetch("/api/timer/stop", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ taskId }) });
    setLoading(false);
    if (res.ok) setRunning(false);
  }

  return running ? (
    <Button variant="secondary" onClick={stop} disabled={loading} leftIcon={<Pause size={16} />}>Pausar</Button>
  ) : (
    <Button variant="cta" onClick={start} disabled={loading} leftIcon={<Play size={16} />}>Retomar</Button>
  );
}
