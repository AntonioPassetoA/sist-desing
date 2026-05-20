import Link from "next/link";
import { getSession } from "@/lib/auth/session";
import { db, roteiros } from "@/lib/db";
import { and, count, desc, eq, inArray } from "drizzle-orm";
import { StatusPill } from "@/components/status-pill";
import { formatDataCurta, diasAteData, FORMATO_LABEL } from "@/lib/helpers";

const DIA_SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const ICONE_FORMATO: Record<string, string> = {
  reels: "▶",
  video_institucional: "▶",
  carrossel: "▦",
  foto_unica: "◯",
};

export default async function PainelDoutor({
  searchParams,
}: {
  searchParams: Promise<{ aba?: string }>;
}) {
  const session = await getSession();
  if (!session) return null;

  const { aba } = await searchParams;

  // Pendentes
  const pendentes = await db
    .select()
    .from(roteiros)
    .where(and(eq(roteiros.doutorId, session.userId), eq(roteiros.status, "pendente")))
    .orderBy(roteiros.prazo, desc(roteiros.createdAt));

  // Em produção
  const emProducao = await db
    .select()
    .from(roteiros)
    .where(
      and(
        eq(roteiros.doutorId, session.userId),
        inArray(roteiros.status, ["gravado", "em_edicao", "pronto"]),
      ),
    )
    .orderBy(desc(roteiros.updatedAt));

  const [{ publicadosCount }] = await db
    .select({ publicadosCount: count() })
    .from(roteiros)
    .where(and(eq(roteiros.doutorId, session.userId), eq(roteiros.status, "publicado")));

  const hoje = new Date();
  const dataHoje = `${DIA_SEMANA[hoje.getDay()]} · ${String(hoje.getDate()).padStart(2, "0")}.${String(hoje.getMonth() + 1).padStart(2, "0")}.${hoje.getFullYear()} · ${hoje.getHours()}:${String(hoje.getMinutes()).padStart(2, "0")}`;

  return (
    <div>
      {/* Top bar */}
      <div className="flex items-center gap-3.5 px-9 py-5 border-b border-[var(--color-line-soft)]">
        <div className="flex-1 max-w-md bg-[var(--color-surface)] border border-[var(--color-line-soft)] rounded-lg px-3.5 py-2 flex items-center gap-2.5">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="opacity-50 shrink-0">
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.3-4.3" />
          </svg>
          <input
            placeholder="Buscar nos meus roteiros…"
            className="flex-1 bg-transparent outline-none text-[13.5px]"
          />
        </div>
      </div>

      {/* Hero */}
      <div className="px-9 pt-12 pb-9 relative overflow-hidden border-b border-[var(--color-line-soft)]">
        <div
          aria-hidden
          className="absolute -top-10 -right-10 w-72 h-72 pointer-events-none"
          style={{ background: "radial-gradient(circle, rgb(180 59 20 / 0.1), transparent 70%)" }}
        />
        <div className="relative z-10">
          <div className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--color-muted)] mb-3 flex items-center gap-2.5 before:content-[''] before:w-[18px] before:h-px before:bg-[var(--color-accent)]">
            {dataHoje}
          </div>
          <h1 className="font-display text-[52px] tracking-[-0.03em] leading-[1.05] max-w-3xl">
            Olá, <em className="italic font-light text-[var(--color-accent)]">{session.nome}.</em>
            <br />
            {pendentes.length > 0
              ? `Você tem ${pendentes.length} roteiro${pendentes.length > 1 ? "s" : ""} esperando.`
              : "Tudo em dia por aqui."}
          </h1>
          <p className="mt-4 text-[var(--color-muted)] text-[15px] leading-relaxed max-w-2xl">
            Quando estiver pronto, abre o roteiro, grava pelo celular e envia. Nós cuidamos da edição e do resto.
          </p>

          <div className="flex flex-wrap gap-4 mt-8">
            <SummaryItem cor="var(--color-accent)" valor={pendentes.length} label="Aguardando\nsua gravação" />
            <SummaryItem cor="var(--color-ocean)" valor={emProducao.length} label="Em produção\ncom a equipe" />
            <SummaryItem cor="var(--color-forest)" valor={publicadosCount} label="Publicados\nno total" />
          </div>
        </div>
      </div>

      <div className="px-9 py-9">
        {!aba && (
          <>
            <SectionTitle titulo="Aguardando você" count={pendentes.length} />
            {pendentes.length === 0 ? (
              <EmptyMessage texto="Tudo em dia. Quando a equipe enviar um roteiro novo, ele aparece aqui." />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
                {pendentes.map((r) => (
                  <RoteiroCard key={r.id} roteiro={r} />
                ))}
              </div>
            )}

            {emProducao.length > 0 && (
              <>
                <SectionTitle titulo="Em produção" count={emProducao.length} />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {emProducao.map((r) => (
                    <RoteiroCard key={r.id} roteiro={r} simples />
                  ))}
                </div>
              </>
            )}
          </>
        )}

        {aba === "producao" && (
          <>
            <SectionTitle titulo="Em produção" count={emProducao.length} />
            {emProducao.length === 0 ? (
              <EmptyMessage texto="Nenhum roteiro em produção no momento." />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {emProducao.map((r) => (
                  <RoteiroCard key={r.id} roteiro={r} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function SummaryItem({ valor, label, cor }: { valor: number; label: string; cor: string }) {
  return (
    <div className="flex items-center gap-3 px-5 py-3.5 bg-[var(--color-surface)] border border-[var(--color-line-soft)] rounded-xl">
      <div className="font-display text-[32px] leading-none tracking-[-0.025em]" style={{ color: cor }}>
        {valor}
      </div>
      <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--color-muted)] leading-tight whitespace-pre-line">
        {label}
      </div>
    </div>
  );
}

function SectionTitle({ titulo, count }: { titulo: string; count: number }) {
  return (
    <div className="flex justify-between items-end mb-5">
      <h2 className="font-display text-[30px] tracking-[-0.02em]">
        {titulo} <em className="italic font-light text-[var(--color-muted)]">· {count}</em>
      </h2>
    </div>
  );
}

function EmptyMessage({ texto }: { texto: string }) {
  return (
    <div className="bg-[var(--color-surface)] border border-dashed border-[var(--color-line)] rounded-xl px-6 py-12 text-center mb-10">
      <p className="text-[var(--color-muted)] text-[14px]">{texto}</p>
    </div>
  );
}

type Roteiro = typeof roteiros.$inferSelect;

function RoteiroCard({ roteiro, simples = false }: { roteiro: Roteiro; simples?: boolean }) {
  const urgente = roteiro.prioridade === "urgente";
  return (
    <Link
      href={`/painel/${roteiro.id}`}
      className={`block rounded-2xl border p-6 hover:-translate-y-0.5 hover:shadow-lg hover:border-[var(--color-ink)] transition-all relative overflow-hidden ${
        urgente
          ? "border-[rgb(180_59_20_/_0.3)] bg-gradient-to-b from-[rgb(180_59_20_/_0.04)] to-[var(--color-surface)]"
          : "border-[var(--color-line-soft)] bg-[var(--color-surface)]"
      }`}
    >
      <div className="flex justify-between items-start mb-3.5">
        <span className="font-mono text-[11px] text-[var(--color-muted)] tracking-wide">
          {roteiro.codigo}
        </span>
        <StatusPill status={roteiro.status} variant="short" />
      </div>

      <h3 className="font-display text-[24px] tracking-[-0.015em] leading-tight mb-2.5">
        {roteiro.titulo}
      </h3>

      {!simples && roteiro.observacoes && (
        <p className="text-[13.5px] leading-relaxed text-[var(--color-ink-soft)] mb-4 line-clamp-2">
          {roteiro.observacoes}
        </p>
      )}

      {!simples && (
        <div className="flex flex-wrap gap-2 mb-4">
          <MetaPill>
            {ICONE_FORMATO[roteiro.formato]} {FORMATO_LABEL[roteiro.formato]}
          </MetaPill>
          {Array.isArray(roteiro.cenas) && roteiro.cenas.length > 0 && (
            <MetaPill>◐ {roteiro.cenas.length} cena{roteiro.cenas.length > 1 ? "s" : ""}</MetaPill>
          )}
        </div>
      )}

      <div className="flex justify-between items-center pt-4 border-t border-[var(--color-line-soft)]">
        <span className="font-mono text-[11.5px] text-[var(--color-ink-soft)]">
          {roteiro.prazo ? (
            <>
              Prazo:{" "}
              <strong className={urgente ? "text-[var(--color-accent)] font-medium" : "text-[var(--color-ink)] font-medium"}>
                {formatDataCurta(roteiro.prazo)} · {diasAteData(roteiro.prazo)}
              </strong>
            </>
          ) : (
            <span className="text-[var(--color-muted)]">Sem prazo</span>
          )}
        </span>
        <span className="text-[var(--color-ink)] font-medium text-[13px]">Abrir →</span>
      </div>
    </Link>
  );
}

function MetaPill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[var(--color-bg-2)] rounded-full text-[11px] text-[var(--color-ink-soft)]">
      {children}
    </span>
  );
}

export const dynamic = "force-dynamic";
