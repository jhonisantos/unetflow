"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Mail, Lock } from "lucide-react";

export default function LoginPage() {
  const supabase = supabaseBrowser();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return setErr(error.message);
    window.location.href = "/dashboard";
  }

  return (
    <Card>
      <CardHeader>
        <div className="text-lg font-extrabold text-slate-800">Unetflow • Login</div>
        <div className="text-sm text-slate-500">Acesse sua agenda, kanban e indicadores.</div>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <label className="text-sm font-semibold text-slate-700">Email</label>
            <div className="mt-1 relative">
              <Mail size={16} className="absolute left-3 top-3 text-slate-400" />
              <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" className="pl-9" />
            </div>
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-700">Senha</label>
            <div className="mt-1 relative">
              <Lock size={16} className="absolute left-3 top-3 text-slate-400" />
              <Input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="••••••••" className="pl-9" />
            </div>
          </div>

          {err && <div className="text-sm text-red-600">{err}</div>}

          <Button type="submit" variant="cta" className="w-full" disabled={loading}>
            {loading ? "Entrando..." : "Entrar"}
          </Button>

          <div className="text-xs text-slate-500">
            Crie o Coordenador em <b>Authentication</b> e depois insira o profile no SQL (README).
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
