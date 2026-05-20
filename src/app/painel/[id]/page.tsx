import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { db, roteiros, users, eventos } from "@/lib/db";
import { and, desc, eq } from "drizzle-orm";
import { StatusPill } from "@/components/status-pill";
import { Avatar } from "@/components/avatar";
import { formatDataCurta, diasAteData } from "@/lib/helpers";
import type { Cena } from "@/lib/db/schema";
import { UploadArea } from "./upload-area";

const CHECKLIST = [
  { id: "decorar", label: "Decorar as cenas (não precisa ser ao pé da letra)" },
  { id: "luz", label: "Local com boa luz natural" },
  { id: "audio", label: "Áudio sem eco — fugir de banheiros e cozinhas" },
  { id: "vertical", label: "Celular na vertical, apoiado" },
];

export default async function RoteiroDoutor({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { id } = await params;

  const [r] = await db
    .select({
      roteiro: roteiros,
      designerNome: users.nome,
    })
    .from(roteiros)
    .innerJoin(users, eq(users.id, roteiros.designerId))
    .where(and(eq(roteiros.id, id), eq(roteiros.doutorId, session.userId)))
    .limit(1);

  if (!r) notFound();

  const roteiro = r.roteiro;
  const cenas: Cena[] = Array.isArray(roteiro.cenas) ? roteiro.cenas : [];

  const eventoList = await db
    .select()
    .from(eventos)
    .where(eq(eventos.roteiroId, roteiro.id))
    .orderBy(desc(eventos.createdAt))
    .limit(5);

  const podeGravar = roteiro.status === "pendente";

  return (
    <div>
      <div className="flex items-center gap-3.5 px-9 py-5 border-b border-[var(--color-line-soft)]">
        <Link
          href="/painel"
          className="inline-flex items-center gap-2 text-[var(--color-muted)] text-[13px] font-medium hover:text-[var(--color-ink)]"
        >
          <span aria-hidden>←</span> Voltar
        </Link>
      </div>

      <div className="px-9 py-9">
        {/* Cabeçalho */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-7 border-b border-[var(--color-line-soft)] mb-8">
          <div>
            <div className="flex items-center gap-3.5 mb-3.5 flex-wrap">
              <span className="font-mono text-[11.5px] px-2 py-1 bg-[var(--color-bg-2)] rounded text-[var(--color-ink-soft)]">
                {roteiro.codigo}
              </span>
              <StatusPill status={roteiro.status} />
              {roteiro.prazo && (
                <span className="text-[var(--color-muted)] text-[13px]">
                  · Prazo:{" "}
                  <strong className={roteiro.prioridade === "urgente" ? "text-[var(--color-accent)] font-medium" : "text-[var(--color-ink)] font-medium"}>
                    {formatDataCurta(roteiro.prazo)} · {diasAteData(roteiro.prazo)}
                  </strong>
                </span>
              )}
            </div>
            <h1 className="font-display text-[48px] tracking-[-0.03em] leading-[1.05] mb-4">
              {roteiro.titulo}
            </h1>
            <div className="flex items-center gap-2.5 text-[13.5px] text-[var(--color-muted)]">
              <Avatar nome={r.designerNome} size={28} />
              Roteiro escrito por{" "}
              <strong className="text-[var(--color-ink)] font-medium">{r.designerNome}</strong>
            </div>
          </div>
        </div>

        {/* Grid: roteiro à esquerda, upload + checklist à direita */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-9 items-start">
          {/* Roteiro */}
          <article className="bg-[var(--color-surface)] border border-[var(--color-line-soft)] rounded-2xl px-10 py-9 font-display text-[18px] leading-[1.7] text-[var(--color-ink-soft)]">
            {cenas.length === 0 && (
              <p className="text-[var(--color-muted)] italic">Nenhuma cena escrita ainda.</p>
            )}
            {cenas.map((cena, i) => (
              <div key={i} className={i > 0 ? "mt-8" : ""}>
                <div className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--color-accent)] mb-2 font-sans">
                  Cena {String(i + 1).padStart(2, "0")} · {cena.titulo}
                </div>
                <h3 className="font-display italic font-medium text-[28px] tracking-[-0.02em] text-[var(--color-ink)] mb-3.5">
                  &ldquo;{cena.texto.split(".")[0]}&hellip;&rdquo;
                </h3>
                <p className="whitespace-pre-line">{cena.texto}</p>
              </div>
            ))}

            {roteiro.observacoes && (
              <div className="mt-10 pt-6 border-t border-[var(--color-line-soft)]">
                <div className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--color-muted)] mb-2.5 font-sans">
                  Observações da equipe
                </div>
                <p className="text-[15px] text-[var(--color-ink-soft)] italic font-sans leading-relaxed">
                  {roteiro.observacoes}
                </p>
              </div>
            )}

            {roteiro.tom.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2 font-sans">
                {roteiro.tom.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-[var(--color-bg-2)] rounded-full text-[11.5px] text-[var(--color-ink-soft)]"
                  >
                    tom: {t}
                  </span>
                ))}
              </div>
            )}
          </article>

          {/* Side: upload + checklist + timeline */}
          <aside className="flex flex-col gap-4 lg:sticky lg:top-8">
            {podeGravar ? (
              <UploadArea roteiroId={roteiro.id} />
            ) : (
              <div className="bg-[var(--color-surface)] border border-[var(--color-line-soft)] rounded-2xl p-6">
                <h4 className="font-display font-medium text-base mb-2">Status atual</h4>
                <p className="text-[13px] leading-relaxed text-[var(--color-muted)]">
                  Você já enviou esse roteiro. Agora é com a equipe — eles editam e te avisam quando estiver pronto.
                </p>
              </div>
            )}

            <div className="bg-[var(--color-surface)] border border-[var(--color-line-soft)] rounded-2xl p-6">
              <h4 className="font-display font-medium text-base mb-3.5">Antes de gravar</h4>
              <ul className="space-y-2.5">
                <li className="flex items-start gap-2.5 text-[13px] text-[var(--color-muted)] line-through">
                  <span className="w-[18px] h-[18px] rounded-md bg-[var(--color-forest)] text-[var(--color-bg)] flex items-center justify-center text-[10px] shrink-0 mt-px">
                    ✓
                  </span>
                  Roteiro enviado
                </li>
                {CHECKLIST.map((item) => (
                  <li key={item.id} className="flex items-start gap-2.5 text-[13px] text-[var(--color-ink-soft)] leading-relaxed">
                    <span className="w-[18px] h-[18px] rounded-md border border-[var(--color-line)] shrink-0 mt-px" />
                    {item.label}
                  </li>
                ))}
              </ul>
            </div>

            {eventoList.length > 0 && (
              <div className="bg-[var(--color-surface)] border border-[var(--color-line-soft)] rounded-2xl p-6">
                <h4 className="font-display font-medium text-base mb-3.5">Linha do tempo</h4>
                <ul className="space-y-2.5">
                  {eventoList.map((ev) => (
                    <li key={ev.id} className="text-[12.5px] text-[var(--color-muted)] flex gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-accent)] shrink-0">
                        {ev.tipo}
                      </span>
                      <span className="leading-relaxed">
                        {ev.mensagem ?? "—"}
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
