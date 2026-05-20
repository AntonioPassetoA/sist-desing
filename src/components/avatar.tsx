import { avatarColors, initials } from "@/lib/helpers";

export function Avatar({
  nome,
  size = 30,
  className = "",
}: {
  nome: string;
  size?: number;
  className?: string;
}) {
  const { from, to } = avatarColors(nome);
  const fontSize = Math.max(10, Math.floor(size * 0.36));
  return (
    <div
      className={`rounded-full flex items-center justify-center text-[var(--color-bg)] font-display font-medium shrink-0 ${className}`}
      style={{
        width: size,
        height: size,
        fontSize,
        background: `linear-gradient(135deg, ${from}, ${to})`,
      }}
    >
      {initials(nome)}
    </div>
  );
}
