/* Helpers visuais e de formatação compartilhados */

export const ROTEIRO_STATUS_LABEL: Record<string, string> = {
  rascunho: "Rascunho",
  pendente: "Aguardando gravação",
  gravado: "Gravado · pronto pra edição",
  em_edicao: "Em edição",
  pronto: "Pronto pra entrega",
  publicado: "Publicado",
};

export const ROTEIRO_STATUS_SHORT: Record<string, string> = {
  rascunho: "Rascunho",
  pendente: "Pendente",
  gravado: "Gravado",
  em_edicao: "Em edição",
  pronto: "Pronto",
  publicado: "Publicado",
};

export const FORMATO_LABEL: Record<string, string> = {
  reels: "Reels — vertical",
  video_institucional: "Vídeo institucional",
  carrossel: "Carrossel · fotos + texto",
  foto_unica: "Foto única",
};

/* Avatar com cores derivadas de uma string (consistente entre renderizações) */
const AVATAR_GRADIENTS = [
  ["#B43B14", "#8C2B0C"], // accent
  ["#1F5A3A", "#0E4B70"], // forest-ocean
  ["#5B2A6E", "#B43B14"], // plum-accent
  ["#A86A05", "#5B2A6E"], // amber-plum
  ["#0E4B70", "#1F5A3A"], // ocean-forest
];

export function avatarColors(seed: string): { from: string; to: string } {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) & 0xffffffff;
  const [from, to] = AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
  return { from, to };
}

export function initials(nome: string): string {
  const palavras = nome
    .replace(/^(Dr\.?|Dra\.?)\s+/i, "")
    .split(/\s+/)
    .filter(Boolean);
  if (palavras.length === 0) return "?";
  if (palavras.length === 1) return palavras[0].slice(0, 2).toUpperCase();
  return (palavras[0][0] + palavras[palavras.length - 1][0]).toUpperCase();
}

/* Datas em PT-BR curtas */
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

export function formatDataCurta(d: Date | string | null | undefined): string {
  if (!d) return "—";
  const date = typeof d === "string" ? new Date(d) : d;
  return `${date.getDate()} ${MESES[date.getMonth()]}`;
}

export function diasAteData(d: Date | string | null | undefined): string {
  if (!d) return "";
  const target = typeof d === "string" ? new Date(d) : d;
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  const diff = Math.round((target.getTime() - hoje.getTime()) / 86400000);
  if (diff < 0) return `${Math.abs(diff)} dia${Math.abs(diff) > 1 ? "s" : ""} atrasado`;
  if (diff === 0) return "hoje";
  if (diff === 1) return "amanhã";
  return `em ${diff} dias`;
}

export function formatTempoRelativo(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  const diff = (Date.now() - date.getTime()) / 1000;
  if (diff < 60) return "agora";
  if (diff < 3600) return `${Math.floor(diff / 60)}min`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  if (diff < 86400 * 7) return `há ${Math.floor(diff / 86400)} dias`;
  return formatDataCurta(date);
}
