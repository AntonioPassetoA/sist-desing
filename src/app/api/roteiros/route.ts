import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db, roteiros, eventos } from "@/lib/db";
import { getSession } from "@/lib/auth/session";

const cenaSchema = z.object({
  ordem: z.number().int().positive(),
  titulo: z.string().min(1),
  texto: z.string().min(1),
});

const schema = z.object({
  titulo: z.string().min(3, "Título muito curto"),
  doutorId: z.string().uuid("Doutor inválido"),
  formato: z.enum(["reels", "video_institucional", "carrossel", "foto_unica"]),
  prioridade: z.enum(["normal", "urgente"]).default("normal"),
  prazo: z.string().nullable().optional(),
  observacoes: z.string().nullable().optional(),
  tom: z.array(z.string()).default([]),
  cenas: z.array(cenaSchema).default([]),
  status: z.enum(["rascunho", "pendente"]).default("pendente"),
});

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || (session.role !== "designer" && session.role !== "admin")) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dados inválidos" },
      { status: 400 },
    );
  }

  const data = parsed.data;

  const [novo] = await db
    .insert(roteiros)
    .values({
      titulo: data.titulo,
      doutorId: data.doutorId,
      designerId: session.userId,
      formato: data.formato,
      prioridade: data.prioridade,
      prazo: data.prazo || null,
      observacoes: data.observacoes ?? null,
      tom: data.tom,
      cenas: data.cenas,
      status: data.status,
    })
    .returning();

  await db.insert(eventos).values({
    roteiroId: novo.id,
    userId: session.userId,
    tipo: data.status === "pendente" ? "enviado" : "criado",
    mensagem: data.status === "pendente"
      ? "Roteiro enviado pro doutor."
      : "Rascunho salvo.",
  });

  return NextResponse.json({ ok: true, id: novo.id, codigo: novo.codigo });
}
