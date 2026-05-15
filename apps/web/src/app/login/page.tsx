"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Gauge } from "lucide-react";
import { api, setSession, type Session } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@fretevision.com");
  const [password, setPassword] = useState("Admin@123456");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const session = await api<Session>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      setSession(session);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Nao foi possivel entrar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="premium-grid flex min-h-screen items-center justify-center px-6">
      <motion.form
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={submit}
        className="w-full max-w-[420px] rounded-[20px] border border-line bg-white p-8 shadow-panel"
      >
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-gradient-to-br from-brand-600 to-brand-700 text-white">
            <Gauge size={24} />
          </div>
          <div>
            <div className="text-2xl font-black text-ink">FreteVision</div>
            <div className="text-sm text-muted">Auditoria de frete empresarial</div>
          </div>
        </div>
        <label htmlFor="email" className="mb-2 block text-sm font-semibold">Email</label>
        <Input id="email" value={email} onChange={(event) => setEmail(event.target.value)} type="email" />
        <label htmlFor="password" className="mb-2 mt-5 block text-sm font-semibold">Senha</label>
        <Input id="password" value={password} onChange={(event) => setPassword(event.target.value)} type="password" />
        {error ? <div className="mt-4 rounded-[10px] bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div> : null}
        <Button className="mt-7 w-full" disabled={loading}>
          {loading ? "Entrando..." : "Entrar"}
        </Button>
      </motion.form>
    </main>
  );
}
