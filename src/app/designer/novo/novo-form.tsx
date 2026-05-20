"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

const TONS = ["acolhedor", "educativo", "bem-humorado", "sério", "inspirador"];
const FORMATOS = [
  { value: "reels", label: "Reels — vídeo vertical · 45s" },
  { value: "video_institucional", label: "Vídeo institucional · 1–2 min" },
  { value: "carrossel", label: "Carrossel — fotos + texto" },
  { value: "foto_unica", label: "Foto única" },
];

type Cena = { titulo: string; texto: string };

export function NovoRoteiroForm({
  doutores,
}: {
  doutores: { id: string; nome: string; especialidade: string | null }[];
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const [titulo, setTitulo] = useState("");
  const [doutorId, setDoutorId] = useState(doutores[0]?.id ?? "");
  const [formato, setFormato] = useState("reels");
  const [prioridade, setPrioridade] = useState("normal");
  const [prazo, setPrazo] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [tom, setTom] = useState<string[]>(["educativo"]);
  const [cenas, setCenas] = useState<Cena[]>([
    { titulo: "Abertura", texto: "" },
    { titulo: "Conteúdo", texto: "" },
    { titulo: "Encerramento", texto: "" },
  ]);

  function toggleTom(t: string) {
    setTom((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  }

  function updateCena(i: number, patch: Partial<Cena>) {
    setCenas((prev) => prev.map((c, idx) => (idx === i ? { ...c, ...patch } : c)));
  }

  function addCena() {
    setCenas((prev) => [...prev, { titulo: `Cena ${prev.length + 1}`, texto: "" }]);
  }

  function removeCena(i: number) {
    setCenas((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function submit(status: "rascunho" | "pendente") {
    setErro(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/roteiros", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          titulo,
          doutorId,
          formato,
          prioridade,
          prazo: prazo || null,
          observacoes: observacoes || null,
          tom,
          cenas: cenas
            .filter((c) => c.texto.trim())
            .map((c, i) => ({ ordem: i + 1, titulo: c.titulo, texto: c.texto })),
          status,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErro(data.error ?? "Falha ao criar");
        setSubmitting(false);
        return;
      }
      router.push("/designer");
      router.refresh();
    } catch {
      setErro("Erro de conexão");
      setSubmitting(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    submit("pendente");
  }

  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-9 items-start">
      <div className="bg-[var(--color-surface)] border border-[var(--color-line-soft)] rounded-xl p-9">
        <Section
          titulo="O básico"
          ajuda="Como esse roteiro vai aparecer no painel do doutor."
        >
          <Field label="Título do roteiro">
            <input
              required
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ex: Tira-dúvidas sobre clareamento dental"
              className="form-input"
            />
          </Field>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <Field label="Doutor">
              <select
                required
                value={doutorId}
                onChange={(e) => setDoutorId(e.target.value)}
                className="form-input form-select"
              >
                {doutores.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.nome} {d.especialidade ? `· ${d.especialidade}` : ""}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Formato">
              <select
                value={formato}
                onChange={(e) => setFormato(e.target.value)}
                className="form-input form-select"
              >
                {FORMATOS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <Field label="Data limite pra gravar">
              <input
                type="date"
                value={prazo}
                onChange={(e) => setPrazo(e.target.value)}
                className="form-input"
              />
            </Field>
            <Field label="Prioridade">
              <select
                value={prioridade}
                onChange={(e) => setPrioridade(e.target.value)}
                className="form-input form-select"
              >
                <option value="normal">Normal</option>
                <option value="urgente">Urgente</option>
              </select>
            </Field>
          </div>
        </Section>

        <Section
          titulo="Roteiro"
          ajuda="Escreva exatamente como o doutor deve falar. Quebre em cenas pra facilitar."
        >
          {cenas.map((cena, i) => (
            <div key={i} className="mb-4">
              <div className="flex items-baseline justify-between mb-2">
                <input
                  value={cena.titulo}
                  onChange={(e) => updateCena(i, { titulo: e.target.value })}
                  className="font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--color-muted)] bg-transparent outline-none border-b border-transparent focus:border-[var(--color-line)] py-1"
                />
                {cenas.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeCena(i)}
                    className="text-[11px] text-[var(--color-muted)] hover:text-[var(--color-accent)]"
                  >
                    remover
                  </button>
                )}
              </div>
              <textarea
                value={cena.texto}
                onChange={(e) => updateCena(i, { texto: e.target.value })}
                rows={4}
                placeholder="O que o doutor fala nessa cena…"
                className="form-input font-display text-base leading-relaxed resize-y min-h-[100px]"
              />
            </div>
          ))}
          <button
            type="button"
            onClick={addCena}
            className="text-[13px] text-[var(--color-accent)] font-medium hover:underline"
          >
            + adicionar cena
          </button>
        </Section>

        <Section
          titulo="Referências e observações"
          ajuda="Tom, cenário, observações. Tudo opcional."
        >
          <Field label="Tom da gravação">
            <div className="flex flex-wrap gap-2 mt-1">
              {TONS.map((t) => (
                <button
                  type="button"
                  key={t}
                  onClick={() => toggleTom(t)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11.5px] border transition-colors ${
                    tom.includes(t)
                      ? "bg-[var(--color-ink)] text-[var(--color-bg)] border-[var(--color-ink)]"
                      : "bg-[var(--color-bg-2)] text-[var(--color-ink-soft)] border-transparent hover:border-[var(--color-line)]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Observações livres">
            <textarea
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              rows={3}
              placeholder="Cenário, luz, dress code, referências visuais…"
              className="form-input resize-y"
            />
          </Field>
        </Section>

        {erro && (
          <div className="text-[13px] text-[var(--color-accent)] bg-[rgb(180_59_20_/_0.07)] border border-[rgb(180_59_20_/_0.2)] rounded-md px-3 py-2 mb-4">
            {erro}
          </div>
        )}

        <div className="flex gap-2.5 justify-end pt-6 border-t border-[var(--color-line-soft)]">
          <button
            type="button"
            onClick={() => submit("rascunho")}
            disabled={submitting}
            className="px-4 py-2.5 rounded-md border border-[var(--color-line)] text-[var(--color-ink)] font-medium text-[13.5px] hover:bg-[var(--color-surface-2)] disabled:opacity-50"
          >
            Salvar rascunho
          </button>
          <button
            type="submit"
            disabled={submitting || !titulo || !doutorId}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[var(--color-ink)] text-[var(--color-bg)] font-medium text-[13.5px] hover:bg-[var(--color-accent)] transition-colors disabled:opacity-50"
          >
            {submitting ? "Enviando…" : "Enviar pro doutor"}
            {!submitting && <span aria-hidden>→</span>}
          </button>
        </div>
      </div>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-9">
        <div className="bg-[var(--color-surface)] border border-[var(--color-line-soft)] rounded-xl p-6">
          <h4 className="font-display font-medium text-base mb-3 flex items-center gap-2 before:content-[''] before:w-2 before:h-2 before:rounded-full before:bg-[var(--color-accent)]">
            O que o doutor vê
          </h4>
          <p className="text-[13px] leading-relaxed text-[var(--color-muted)]">
            Quando enviar, o doutor recebe notificação e pode ler o roteiro pelo celular. Quando ele gravar e fizer upload, você é notificado e o status muda pra <strong className="text-[var(--color-ink)] font-medium">gravado</strong>.
          </p>
        </div>

        <div className="bg-[var(--color-surface)] border border-[var(--color-line-soft)] rounded-xl p-6">
          <h4 className="font-display font-medium text-base mb-3">Boas práticas</h4>
          <ul className="space-y-2.5 text-[13px] text-[var(--color-ink-soft)] leading-relaxed">
            <li className="flex gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[var(--color-ink)] text-[var(--color-bg)] font-mono text-[11px] flex items-center justify-center shrink-0 mt-px">1</span>
              <span>Quebre em cenas curtas — facilita memorizar.</span>
            </li>
            <li className="flex gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[var(--color-ink)] text-[var(--color-bg)] font-mono text-[11px] flex items-center justify-center shrink-0 mt-px">2</span>
              <span>Evite jargões médicos sem explicação.</span>
            </li>
            <li className="flex gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[var(--color-ink)] text-[var(--color-bg)] font-mono text-[11px] flex items-center justify-center shrink-0 mt-px">3</span>
              <span>Termine com um chamado pra ação claro.</span>
            </li>
          </ul>
        </div>
      </aside>

    </form>
  );
}

function Section({
  titulo,
  ajuda,
  children,
}: {
  titulo: string;
  ajuda: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-8 pb-8 border-b border-[var(--color-line-soft)] last:border-b-0 last:mb-0 last:pb-0">
      <h3 className="font-display text-[22px] tracking-[-0.02em] mb-1">{titulo}</h3>
      <p className="text-[13px] text-[var(--color-muted)] mb-4">{ajuda}</p>
      <div className="space-y-3.5">{children}</div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--color-muted)] mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}
