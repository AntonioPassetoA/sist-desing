"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

export function LoginForm({ redirectTo }: { redirectTo?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("ana@pauta.dev");
  const [senha, setSenha] = useState("pauta123");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErro(data.error ?? "Falha no login");
        setLoading(false);
        return;
      }
      router.push(redirectTo ?? data.destino);
      router.refresh();
    } catch {
      setErro("Erro de conexão");
      setLoading(false);
    }
  }

  return (
    <div className="max-w-[380px] w-full mx-auto">
      <h2 className="font-display text-[38px] leading-none tracking-[-0.025em] mb-2">Entrar</h2>
      <p className="text-[var(--color-muted)] text-[14.5px] mb-9">
        Acesse sua área de trabalho com seu e-mail corporativo.
      </p>

      <form onSubmit={onSubmit} className="space-y-5">
        <Field label="E-mail">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu.nome@empresa.com.br"
            required
            autoComplete="email"
            className="w-full bg-transparent border-0 border-b border-[var(--color-line)] py-2.5 text-[16px] text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)] placeholder:text-[#B8AE9F] transition-colors"
          />
        </Field>

        <Field label="Senha">
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="••••••••"
            required
            autoComplete="current-password"
            className="w-full bg-transparent border-0 border-b border-[var(--color-line)] py-2.5 text-[16px] text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)] placeholder:text-[#B8AE9F] transition-colors"
          />
        </Field>

        {erro && (
          <div className="text-[13px] text-[var(--color-accent)] bg-[rgb(180_59_20_/_0.07)] border border-[rgb(180_59_20_/_0.2)] rounded-md px-3 py-2">
            {erro}
          </div>
        )}

        <div className="flex justify-between items-center pt-1 pb-2">
          <label className="flex items-center gap-2 text-[13px] text-[var(--color-ink-soft)] cursor-pointer">
            <input
              type="checkbox"
              defaultChecked
              className="accent-[var(--color-accent)]"
            />
            Manter conectado
          </label>
          <a href="#" className="text-[var(--color-accent)] text-[13px] font-medium hover:underline">
            Esqueci minha senha
          </a>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[var(--color-ink)] text-[var(--color-bg)] py-4 rounded-md font-medium text-[15px] flex items-center justify-center gap-2.5 hover:bg-[var(--color-accent)] hover:-translate-y-px hover:shadow-[0_8px_20px_-8px_rgba(180,59,20,0.45)] transition-all disabled:opacity-50 disabled:hover:transform-none"
        >
          {loading ? "Entrando…" : "Entrar"}
          {!loading && <span aria-hidden>→</span>}
        </button>

        <div className="flex items-center gap-3.5 my-7 text-[var(--color-muted)] font-mono text-[10px] uppercase tracking-[0.15em]">
          <span className="flex-1 h-px bg-[var(--color-line)]" />
          ou use uma das contas de teste
          <span className="flex-1 h-px bg-[var(--color-line)]" />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              setEmail("ana@pauta.dev");
              setSenha("pauta123");
            }}
            className="bg-[var(--color-surface)] border border-[var(--color-line)] p-3.5 rounded-md text-left hover:border-[var(--color-ink)] hover:-translate-y-px transition-all"
          >
            <span className="block font-mono text-[9px] uppercase tracking-[0.15em] text-[var(--color-muted)] mb-1.5">
              Designer
            </span>
            <span className="text-[14px] font-medium text-[var(--color-ink)]">
              ana@pauta.dev →
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              setEmail("carla@pauta.dev");
              setSenha("pauta123");
            }}
            className="bg-[var(--color-surface)] border border-[var(--color-line)] p-3.5 rounded-md text-left hover:border-[var(--color-ink)] hover:-translate-y-px transition-all"
          >
            <span className="block font-mono text-[9px] uppercase tracking-[0.15em] text-[var(--color-muted)] mb-1.5">
              Doutora
            </span>
            <span className="text-[14px] font-medium text-[var(--color-ink)]">
              carla@pauta.dev →
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--color-muted)] mb-2">
        {label}
      </label>
      {children}
    </div>
  );
}
