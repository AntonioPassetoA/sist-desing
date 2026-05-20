import { ROTEIRO_STATUS_LABEL, ROTEIRO_STATUS_SHORT } from "@/lib/helpers";

type Variant = "long" | "short";

export function StatusPill({
  status,
  variant = "long",
}: {
  status: string;
  variant?: Variant;
}) {
  const label = variant === "long" ? ROTEIRO_STATUS_LABEL[status] : ROTEIRO_STATUS_SHORT[status];
  const cls = STATUS_CLASS[status] ?? "status-rascunho";
  return (
    <span className={`status-pill ${cls}`}>
      <span className="pip" />
      {label ?? status}
    </span>
  );
}

const STATUS_CLASS: Record<string, string> = {
  rascunho: "status-rascunho",
  pendente: "status-pendente",
  gravado: "status-gravado",
  em_edicao: "status-edicao",
  pronto: "status-pronto",
  publicado: "status-publicado",
};
