import { getSession } from "@/lib/auth/session";
import { Sidebar } from "@/components/sidebar";
import { db, roteiros } from "@/lib/db";
import { and, count, eq, inArray } from "drizzle-orm";
import { redirect } from "next/navigation";

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");

  // contagens do doutor logado
  const [{ pendentes }] = await db
    .select({ pendentes: count() })
    .from(roteiros)
    .where(and(eq(roteiros.doutorId, session.userId), eq(roteiros.status, "pendente")));

  const [{ producao }] = await db
    .select({ producao: count() })
    .from(roteiros)
    .where(
      and(
        eq(roteiros.doutorId, session.userId),
        inArray(roteiros.status, ["gravado", "em_edicao", "pronto"]),
      ),
    );

  const [{ publicados }] = await db
    .select({ publicados: count() })
    .from(roteiros)
    .where(and(eq(roteiros.doutorId, session.userId), eq(roteiros.status, "publicado")));

  return (
    <div className="flex relative z-10">
      <Sidebar
        userNome={session.nome}
        userRole={session.role === "doutor" ? "Doutor(a) · Cliente" : "Admin"}
        sections={[
          {
            title: "Meu painel",
            items: [
              { href: "/painel", label: "Roteiros pendentes", icon: "▣", count: pendentes, active: true },
              { href: "/painel?aba=producao", label: "Em produção", icon: "↻", count: producao },
              { href: "/painel?aba=publicados", label: "Publicados", icon: "✓", count: publicados },
            ],
          },
        ]}
      />
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}
