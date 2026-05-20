import Link from "next/link";

export default function Home() {
  return (
    <main className="flex-1 flex items-center justify-center px-6 relative z-10">
      <div className="text-center max-w-xl">
        <div className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--color-muted)] mb-5">
          — Estúdio interno
        </div>
        <h1 className="font-display text-6xl leading-[1.02] tracking-[-0.035em] text-[var(--color-ink)] mb-5">
          Do <em className="italic font-light text-[var(--color-accent)]">roteiro</em>
          <br />
          ao corte final.
        </h1>
        <p className="text-[var(--color-muted)] max-w-md mx-auto mb-10 leading-relaxed">
          Designers escrevem. Doutores gravam. Os arquivos chegam organizados no Drive da empresa — sem grupos de WhatsApp, sem links perdidos.
        </p>
        <Link
          href="/login"
          className="inline-flex items-center gap-2 bg-[var(--color-ink)] text-[var(--color-bg)] px-7 py-4 rounded-md font-medium hover:bg-[var(--color-accent)] transition-colors"
        >
          Entrar
          <span aria-hidden>→</span>
        </Link>
      </div>
    </main>
  );
}
