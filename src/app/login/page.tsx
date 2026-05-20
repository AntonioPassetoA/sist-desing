import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { LoginForm } from "./login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const session = await getSession();
  if (session) {
    redirect(session.role === "doutor" ? "/painel" : "/designer");
  }

  const { redirect: redirectTo } = await searchParams;

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] relative z-10">
      {/* Painel artístico (esquerda) */}
      <aside className="hidden lg:flex relative overflow-hidden bg-[var(--color-ink)] text-[var(--color-bg)] p-12 flex-col justify-between">
        <div
          aria-hidden
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at 30% 20%, rgb(180 59 20 / 0.18), transparent 50%), radial-gradient(ellipse at 80% 90%, rgb(31 90 58 / 0.15), transparent 50%)",
          }}
        />
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-[10px] flex items-center justify-center font-display font-semibold text-[20px] text-[var(--color-bg)] bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-deep)] shadow-[0_6px_20px_-8px_rgba(180,59,20,0.5)]">
            P
          </div>
          <div className="font-display italic font-medium text-2xl tracking-tight">Pauta</div>
        </div>
        <div className="relative z-10 max-w-lg">
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[rgb(242_237_227_/_0.5)] mb-6">
            — Estúdio interno
          </div>
          <h1 className="font-display font-normal text-[64px] leading-[1.02] tracking-[-0.035em] mb-7">
            Do <em className="italic font-light text-[#FFA98A]">roteiro</em>, ao corte final, em um só lugar.
          </h1>
          <p className="text-[15px] leading-[1.65] text-[rgb(242_237_227_/_0.65)] max-w-md">
            Designers escrevem. Doutores gravam. Os arquivos chegam organizados no Drive da empresa — sem grupos de WhatsApp, sem links perdidos.
          </p>
        </div>
        <div className="relative z-10 flex justify-between font-mono text-[10.5px] uppercase tracking-[0.15em] text-[rgb(242_237_227_/_0.35)]">
          <span>v0.1 · 2026</span>
          <span>São Paulo · Brasil</span>
        </div>
      </aside>

      {/* Formulário (direita) */}
      <section className="flex flex-col justify-center px-8 lg:px-16 py-12">
        <LoginForm redirectTo={redirectTo} />
      </section>
    </main>
  );
}
