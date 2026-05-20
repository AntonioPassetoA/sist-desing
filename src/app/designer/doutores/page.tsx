import Link from "next/link";
import { db, users, roteiros } from "@/lib/db";
import { and, count, eq } from "drizzle-orm";
import { Avatar } from "@/components/avatar";

export default async function DoutoresPage() {
  const lista = await db
    .select({
      id: users.id,
      nome: users.nome,
      email: users.email,
      especialidade: users.especialidade,
      telefone: users.telefone,
      ativo: users.ativo,
      criadoEm: users.createdAt,
    })
    .from(users)
    .where(eq(users.role, "doutor"))
    .orderBy(users.nome);

  // contagem de roteiros pendentes por doutor
  const contagens = await Promise.all(
    lista.map(async (d) => {
      const [{ pendentes }] = await db
        .select({ pendentes: count() })
        .from(roteiros)
        .where(and(eq(roteiros.doutorId, d.id), eq(roteiros.status, "pendente")));
      return { id: d.id, pendentes };
    }),
  );
  const mapPendentes = Object.fromEntries(contagens.map((c) => [c.id, c.pendentes]));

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
            Equipe · {lista.length} doutores
          </div>
          <h1 className="font-display text-[54px] tracking-[-0.03em] leading-none">
            Doutores <em className="italic font-light text-[var(--color-accent)]">cadastrados</em>
          </h1>
        </div>

        <div className="bg-[var(--color-surface)] border border-[var(--color-line-soft)] rounded-xl overflow-hidden">
          <div className="hidden md:grid grid-cols-[1fr_220px_140px_120px] gap-4 px-5 py-3 bg-[var(--color-surface-2)] font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--color-muted)]">
            <span>Nome</span>
            <span>Especialidade</span>
            <span>Pendentes</span>
            <span>Status</span>
          </div>

          {lista.length === 0 && (
            <div className="px-5 py-12 text-center text-[var(--color-muted)] text-sm">
              Nenhum doutor cadastrado ainda.
            </div>
          )}

          {lista.map((d) => (
            <div
              key={d.id}
              className="grid grid-cols-1 md:grid-cols-[1fr_220px_140px_120px] gap-4 items-center px-5 py-4 border-b last:border-b-0 border-[var(--color-line-soft)]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Avatar nome={d.nome} size={36} />
                <div className="min-w-0">
                  <div className="text-[14px] font-medium truncate">{d.nome}</div>
                  <div className="text-[11.5px] text-[var(--color-muted)] truncate font-mono">
                    {d.email}
                  </div>
                </div>
              </div>
              <div className="text-[13px] text-[var(--color-ink-soft)]">
                {d.especialidade ?? "—"}
              </div>
              <div className="text-[13px]">
                {mapPendentes[d.id] > 0 ? (
                  <span className="text-[var(--color-accent)] font-medium">
                    {mapPendentes[d.id]} pendente{mapPendentes[d.id] > 1 ? "s" : ""}
                  </span>
                ) : (
                  <span className="text-[var(--color-muted)]">nada agora</span>
                )}
              </div>
              <div>
                {d.ativo ? (
                  <span className="status-pill status-pronto">
                    <span className="pip" />
                    Ativo
                  </span>
                ) : (
                  <span className="status-pill status-rascunho">
                    <span className="pip" />
                    Inativo
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        <p className="text-[13px] text-[var(--color-muted)] mt-6">
          O cadastro de novos doutores ainda não está aqui — por enquanto rode o seed pra adicionar. Em breve adiciono o formulário.
        </p>
      </div>
    </div>
  );
}

export const dynamic = "force-dynamic";
