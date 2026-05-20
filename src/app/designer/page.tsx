import Link from "next/link";
import { db, roteiros, users } from "@/lib/db";
import { count, desc, eq, sql } from "drizzle-orm";
import { StatusPill } from "@/components/status-pill";
import { Avatar } from "@/components/avatar";
import { formatDataCurta, diasAteData } from "@/lib/helpers";

const MES_PT = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];
const DIA_SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

export default async function DesignerDashboard({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;

  // Stats
  const [stats] = await db
    .select({
      pendente: sql<number>`count(*) filter (where status = 'pendente')`,
      gravado: sql<number>`count(*) filter (where status = 'gravado')`,
      emEdicao: sql<number>`count(*) filter (where status = 'em_edicao')`,
      prontoMes: sql<number>`count(*) filter (where status in ('pronto','publicado') and date_trunc('month', updated_at) = date_trunc('month', now()))`,
      total: count(),
    })
    .from(roteiros);

  // Lista de roteiros (com nome do doutor)
  const lista = await db
    .select({
      id: roteiros.id,
      codigo: roteiros.codigo,
      titulo: roteiros.titulo,
      observacoes: roteiros.observacoes,
      status: roteiros.status,
      prazo: roteiros.prazo,
      prioridade: roteiros.prioridade,
      doutorNome: users.nome,
      doutorEspecialidade: users.especialidade,
      updatedAt: roteiros.updatedAt,
    })
    .from(roteiros)
    .innerJoin(users, eq(users.id, roteiros.doutorId))
    .where(status ? eq(roteiros.status, status as never) : undefined)
    .orderBy(desc(roteiros.updatedAt))
    .limit(50);

  const hoje = new Date();
  const dataHoje = `${DIA_SEMANA[hoje.getDay()]} · ${String(hoje.getDate()).padStart(2, "0")}.${String(hoje.getMonth() + 1).padStart(2, "0")}.${hoje.getFullYear()}`;

  return (
    <div>
      {/* Top bar */}
      <div className="flex items-center gap-3.5 px-9 py-5 border-b border-[var(--color-line-soft)]">
        <div className="flex-1 max-w-md bg-[var(--color-surface)] border border-[var(--color-line-soft)] rounded-lg px-3.5 py-2 flex items-center gap-2.5 focus-within:border-[var(--color-ink)] transition-colors">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="opacity-50 shrink-0">
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.3-4.3" />
          </svg>
          <input
            placeholder="Buscar roteiro, doutor, tag…"
            className="flex-1 bg-transparent outline-none text-[13.5px]"
          />
          <kbd className="font-mono text-[10px] px-1.5 py-px bg-[var(--color-bg-2)] border border-[var(--color-line)] rounded text-[var(--color-muted)]">
            ⌘K
          </kbd>
        </div>
        <Link
          href="/designer/novo"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[var(--color-ink)] text-[var(--color-bg)] font-medium text-[13.5px] hover:bg-[var(--color-accent)] transition-colors ml-auto"
        >
          <span className="text-base leading-none">+</span>
          Novo roteiro
        </Link>
      </div>

      <div className="px-9 py-9">
        {/* Page head */}
        <div className="flex justify-between items-end mb-8 gap-6">
          <div>
            <div className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--color-muted)] mb-2.5 flex items-center gap-2.5 before:content-[''] before:w-[18px] before:h-px before:bg-[var(--color-accent)]">
              {dataHoje}
            </div>
            <h1 className="font-display text-[54px] tracking-[-0.03em] leading-none">
              Roteiros <em className="italic font-light text-[var(--color-accent)]">em produção</em>
            </h1>
            <p className="text-[var(--color-muted)] text-sm mt-2.5 max-w-xl leading-relaxed">
              Acompanhe o que está com cada doutor, o que chegou pra edição e o que já está pronto pra entrega.
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--color-line-soft)] border border-[var(--color-line-soft)] rounded-xl overflow-hidden mb-9">
          <Stat label="Aguardando gravação" value={stats.pendente} />
          <Stat label="Gravados · pra edição" value={stats.gravado} />
          <Stat label="Em edição" value={stats.emEdicao} />
          <Stat label="Prontos · este mês" value={stats.prontoMes} />
        </div>

        {/* Filtros */}
        <div className="flex items-center gap-2.5 mb-5 flex-wrap">
          <FilterChip href="/designer" label="Todos" count={stats.total} active={!status} />
          <FilterChip href="/designer?status=pendente" label="Pendentes" count={stats.pendente} active={status === "pendente"} />
          <FilterChip href="/designer?status=gravado" label="Gravados" count={stats.gravado} active={status === "gravado"} />
          <FilterChip href="/designer?status=em_edicao" label="Em edição" count={stats.emEdicao} active={status === "em_edicao"} />
        </div>

        {/* Lista */}
        <div className="bg-[var(--color-surface)] border border-[var(--color-line-soft)] rounded-xl overflow-hidden">
          <div className="hidden md:grid grid-cols-[90px_1fr_200px_180px_120px_50px] gap-4 px-5 py-3 bg-[var(--color-surface-2)] font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--color-muted)]">
            <span>Cód.</span>
            <span>Título</span>
            <span>Doutor</span>
            <span>Status</span>
            <span>Prazo</span>
            <span />
          </div>

          {lista.length === 0 && (
            <div className="px-5 py-16 text-center">
              <p className="text-[var(--color-muted)] mb-4">Nenhum roteiro {status ? "nesse status" : "ainda"}.</p>
              <Link
                href="/designer/novo"
                className="text-[var(--color-accent)] text-sm font-medium hover:underline"
              >
                Criar o primeiro →
              </Link>
            </div>
          )}

          {lista.map((r) => (
            <Link
              key={r.id}
              href={`/designer/${r.id}`}
              className="grid grid-cols-1 md:grid-cols-[90px_1fr_200px_180px_120px_50px] gap-4 items-center px-5 py-4 border-b last:border-b-0 border-[var(--color-line-soft)] hover:bg-[var(--color-surface-2)] transition-colors group"
            >
              <span className="font-mono text-[11.5px] text-[var(--color-muted)] font-medium hidden md:inline">
                {r.codigo}
              </span>
              <div className="min-w-0">
                <div className="font-display text-[19px] tracking-[-0.015em] leading-tight mb-1 truncate">
                  {r.titulo}
                </div>
                {r.observacoes && (
                  <div className="text-[12.5px] text-[var(--color-muted)] truncate">
                    {r.observacoes}
                  </div>
                )}
              </div>
              <div className="hidden md:flex items-center gap-2.5 min-w-0">
                <Avatar nome={r.doutorNome} size={30} />
                <div className="leading-tight min-w-0">
                  <div className="text-[13px] font-medium text-[var(--color-ink)] truncate">
                    {r.doutorNome}
                  </div>
                  <div className="text-[11px] text-[var(--color-muted)] truncate">
                    {r.doutorEspecialidade ?? "—"}
                  </div>
                </div>
              </div>
              <div>
                <StatusPill status={r.status} variant="short" />
              </div>
              <div className="hidden md:block font-mono text-[12px] text-[var(--color-muted)]">
                <span className="block text-[13px] text-[var(--color-ink)] font-sans font-medium mb-0.5">
                  {formatDataCurta(r.prazo)}
                </span>
                {diasAteData(r.prazo)}
              </div>
              <div className="hidden md:flex justify-end">
                <span className="w-[30px] h-[30px] rounded-full flex items-center justify-center text-[var(--color-ink-soft)] group-hover:bg-[var(--color-ink)] group-hover:text-[var(--color-bg)] transition-colors">
                  →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-[var(--color-surface)] px-6 py-5">
      <div className="font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--color-muted)] mb-3.5">
        {label}
      </div>
      <div className="font-display text-[42px] tracking-[-0.025em] leading-none">{value ?? 0}</div>
    </div>
  );
}

function FilterChip({
  href,
  label,
  count,
  active,
}: {
  href: string;
  label: string;
  count: number;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12.5px] font-medium border transition-colors ${
        active
          ? "bg-[var(--color-ink)] text-[var(--color-bg)] border-[var(--color-ink)]"
          : "bg-[var(--color-surface)] text-[var(--color-ink-soft)] border-[var(--color-line)] hover:border-[var(--color-ink)]"
      }`}
    >
      {label}
      <span className="font-mono text-[10px] opacity-70">{count ?? 0}</span>
    </Link>
  );
}

export const dynamic = "force-dynamic";
