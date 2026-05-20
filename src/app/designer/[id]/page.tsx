import Link from "next/link";
import { notFound } from "next/navigation";
import { db, roteiros, users, arquivos, eventos } from "@/lib/db";
import { desc, eq } from "drizzle-orm";
import { StatusPill } from "@/components/status-pill";
import { Avatar } from "@/components/avatar";
import { formatDataCurta, diasAteData, FORMATO_LABEL, formatTempoRelativo } from "@/lib/helpers";
import type { Cena } from "@/lib/db/schema";

export default async function RoteiroDesignerDetalhe({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // se não for UUID, é alguma sub-rota não-existente — devolve 404 limpo
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    notFound();
  }

  const [r] = await db
    .select({
      roteiro: roteiros,
      doutorNome: users.nome,
      doutorEspecialidade: users.especialidade,
    })
    .from(roteiros)
    .innerJoin(users, eq(users.id, roteiros.doutorId))
    .where(eq(roteiros.id, id))
    .limit(1);

  if (!r) notFound();

  const roteiro = r.roteiro;
  const cenas: Cena[] = Array.isArray(roteiro.cenas) ? roteiro.cenas : [];

  const arquivoList = await db
    .select()
    .from(arquivos)
    .where(eq(arquivos.roteiroId, roteiro.id))
    .orderBy(desc(arquivos.createdAt));

  const eventoList = await db
    .select()
    .from(eventos)
    .where(eq(eventos.roteiroId, roteiro.id))
    .orderBy(desc(eventos.createdAt))
    .limit(10);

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
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-7 border-b border-[var(--color-line-soft)] mb-8">
          <div>
            <div className="flex items-center gap-3.5 mb-3.5 flex-wrap">
              <span className="font-mono text-[11.5px] px-2 py-1 bg-[var(--color-bg-2)] rounded text-[var(--color-ink-soft)]">
                {roteiro.codigo}
              </span>
              <StatusPill status={roteiro.status} />
            </div>
            <h1 className="font-display text-[48px] tracking-[-0.03em] leading-[1.05] mb-4">
              {roteiro.titulo}
            </h1>
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2.5 text-[13.5px]">
                <Avatar nome={r.doutorNome} size={28} />
                <div>
                  <div className="font-medium text-[var(--color-ink)]">{r.doutorNome}</div>
                  <div className="text-[var(--color-muted)] text-[11.5px]">
                    {r.doutorEspecialidade ?? "—"}
                  </div>
                </div>
              </div>
              <span className="text-[var(--color-muted)] text-[13px]">
                · {FORMATO_LABEL[roteiro.formato]}
              </span>
              {roteiro.prazo && (
                <span className="text-[var(--color-muted)] text-[13px]">
                  · Prazo:{" "}
                  <strong className="text-[var(--color-ink)] font-medium">
                    {formatDataCurta(roteiro.prazo)} · {diasAteData(roteiro.prazo)}
                  </strong>
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-9 items-start">
          {/* Roteiro */}
          <article className="bg-[var(--color-surface)] border border-[var(--color-line-soft)] rounded-2xl px-10 py-9 font-display text-[18px] leading-[1.7] text-[var(--color-ink-soft)]">
            {cenas.length === 0 ? (
              <p className="text-[var(--color-muted)] italic">Nenhuma cena escrita ainda.</p>
            ) : (
              cenas.map((cena, i) => (
                <div key={i} className={i > 0 ? "mt-8" : ""}>
                  <div className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--color-accent)] mb-2 font-sans">
                    Cena {String(i + 1).padStart(2, "0")} · {cena.titulo}
                  </div>
                  <p className="whitespace-pre-line">{cena.texto}</p>
                </div>
              ))
            )}

            {roteiro.observacoes && (
              <div className="mt-10 pt-6 border-t border-[var(--color-line-soft)]">
                <div className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--color-muted)] mb-2.5 font-sans">
                  Observações
                </div>
                <p className="text-[15px] font-sans leading-relaxed">{roteiro.observacoes}</p>
              </div>
            )}
          </article>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-8">
            <div className="bg-[var(--color-surface)] border border-[var(--color-line-soft)] rounded-2xl p-6">
              <h4 className="font-display font-medium text-base mb-3.5">
                Arquivos recebidos {arquivoList.length > 0 && `· ${arquivoList.length}`}
              </h4>
              {arquivoList.length === 0 ? (
                <p className="text-[13px] text-[var(--color-muted)] leading-relaxed">
                  Nada ainda. Quando o doutor enviar, aparece aqui.
                </p>
              ) : (
                <ul className="space-y-2">
                  {arquivoList.map((a) => (
                    <li key={a.id} className="flex items-center gap-2.5 py-2 border-b border-[var(--color-line-soft)] last:border-b-0">
                      <span className="w-7 h-7 rounded-md bg-[var(--color-bg-2)] flex items-center justify-center text-[var(--color-ink-soft)] text-[12px] shrink-0">
                        {a.tipo === "foto" ? "◯" : "▶"}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="text-[12.5px] font-medium truncate">{a.nome}</div>
                        <div className="text-[10.5px] text-[var(--color-muted)]">
                          {formatTempoRelativo(a.createdAt)} · {(Number(a.tamanhoBytes ?? 0) / 1_000_000).toFixed(1)}MB
                        </div>
                      </div>
                      {a.driveLink && (
                        <a
                          href={a.driveLink}
                          target="_blank"
                          rel="noopener"
                          className="text-[11.5px] text-[var(--color-accent)] font-medium hover:underline"
                        >
                          Drive →
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {eventoList.length > 0 && (
              <div className="bg-[var(--color-surface)] border border-[var(--color-line-soft)] rounded-2xl p-6">
                <h4 className="font-display font-medium text-base mb-3.5">Linha do tempo</h4>
                <ul className="space-y-2.5">
                  {eventoList.map((ev) => (
                    <li key={ev.id} className="text-[12.5px] flex gap-2 leading-relaxed">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-accent)] shrink-0 mt-0.5">
                        {ev.tipo}
                      </span>
                      <span className="text-[var(--color-ink-soft)] flex-1">
                        {ev.mensagem ?? "—"}
                        <span className="block text-[10.5px] text-[var(--color-muted)] mt-0.5">
                          {formatTempoRelativo(ev.createdAt)}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}

export const dynamic = "force-dynamic";
