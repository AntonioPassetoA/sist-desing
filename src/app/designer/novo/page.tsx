import Link from "next/link";
import { db, users } from "@/lib/db";
import { and, eq } from "drizzle-orm";
import { NovoRoteiroForm } from "./novo-form";

export default async function NovoRoteiroPage() {
  const doutores = await db
    .select({
      id: users.id,
      nome: users.nome,
      especialidade: users.especialidade,
    })
    .from(users)
    .where(and(eq(users.role, "doutor"), eq(users.ativo, true)))
    .orderBy(users.nome);

  return (
    <div>
      <div className="flex items-center gap-3.5 px-9 py-5 border-b border-[var(--color-line-soft)]">
        <Link
          href="/designer"
          className="inline-flex items-center gap-2 text-[var(--color-muted)] text-[13px] font-medium hover:text-[var(--color-ink)]"
        >
          <span aria-hidden>←</span> Voltar pra roteiros
        </Link>
      </div>

      <div className="px-9 py-9">
        <div className="mb-7">
          <div className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--color-muted)] mb-2.5 flex items-center gap-2.5 before:content-[''] before:w-[18px] before:h-px before:bg-[var(--color-accent)]">
            Novo · Rascunho
          </div>
          <h1 className="font-display text-[54px] tracking-[-0.03em] leading-none">
            Escreva o <em className="italic font-light text-[var(--color-accent)]">roteiro</em>
          </h1>
          <p className="text-[var(--color-muted)] text-sm mt-2.5 max-w-xl leading-relaxed">
            Defina o doutor, o objetivo e o conteúdo. Quando enviar, ele recebe notificação e acesso pelo painel dele.
          </p>
        </div>

        <NovoRoteiroForm doutores={doutores} />
      </div>
    </div>
  );
}

export const dynamic = "force-dynamic";
