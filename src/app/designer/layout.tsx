import { getSession } from "@/lib/auth/session";
import { Sidebar } from "@/components/sidebar";
import { db, roteiros } from "@/lib/db";
import { count, eq } from "drizzle-orm";
import { redirect } from "next/navigation";

export default async function DesignerLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");

  // Contagens pro sidebar
  const [{ totalRoteiros }] = await db
    .select({ totalRoteiros: count() })
    .from(roteiros);

  const [{ emEdicao }] = await db
    .select({ emEdicao: count() })
    .from(roteiros)
    .where(eq(roteiros.status, "em_edicao"));

  const [{ aprovados }] = await db
    .select({ aprovados: count() })
    .from(roteiros)
    .where(eq(roteiros.status, "publicado"));

  return (
    <div className="flex relative z-10">
      <Sidebar
        userNome={session.nome}
        userRole="Designer · Estúdio"
        sections={[
          {
            title: "Trabalho",
            items: [
              { href: "/designer", label: "Roteiros", icon: "▦", count: totalRoteiros, active: true },
              { href: "/designer?status=em_edicao", label: "Em edição", icon: "◐", count: emEdicao },
              { href: "/designer?status=publicado", label: "Aprovados", icon: "✓", count: aprovados },
            ],
          },
          {
            title: "Equipe",
            items: [
              { href: "/designer/doutores", label: "Doutores", icon: "◍" },
            ],
          },
        ]}
      />
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}
