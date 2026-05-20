import { NextRequest, NextResponse } from "next/server";
import { db, roteiros, arquivos, eventos, users } from "@/lib/db";
import { and, eq } from "drizzle-orm";
import { getSession } from "@/lib/auth/session";
import { driveConfigurado, uploadParaDrive } from "@/lib/drive";

export const runtime = "nodejs";
export const maxDuration = 300;

const TIPOS_VALIDOS = ["gravacao_bruta", "foto", "referencia", "edicao_final"] as const;
const MAX_BYTES = 500 * 1024 * 1024; // 500MB

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const form = await req.formData();
  const file = form.get("file");
  const tipo = String(form.get("tipo") ?? "");
  const roteiroId = String(form.get("roteiroId") ?? "");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Arquivo não enviado" }, { status: 400 });
  }
  if (!TIPOS_VALIDOS.includes(tipo as never)) {
    return NextResponse.json({ error: "Tipo de arquivo inválido" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Arquivo muito grande (máx 500MB)" }, { status: 413 });
  }

  // Valida o roteiro e permissões
  const [r] = await db
    .select({
      roteiro: roteiros,
      doutorNome: users.nome,
    })
    .from(roteiros)
    .innerJoin(users, eq(users.id, roteiros.doutorId))
    .where(eq(roteiros.id, roteiroId))
    .limit(1);

  if (!r) {
    return NextResponse.json({ error: "Roteiro não encontrado" }, { status: 404 });
  }

  // Doutor só pode enviar arquivo no próprio roteiro
  if (session.role === "doutor" && r.roteiro.doutorId !== session.userId) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 403 });
  }

  if (!driveConfigurado()) {
    return NextResponse.json(
      {
        error:
          "Upload ainda não disponível: Google Drive não configurado. Avise o time pra terminar a configuração das credenciais.",
      },
      { status: 503 },
    );
  }

  try {
    const result = await uploadParaDrive({
      file,
      roteiroCodigo: r.roteiro.codigo,
      doutorNome: r.doutorNome,
    });

    await db.insert(arquivos).values({
      roteiroId,
      tipo: tipo as (typeof TIPOS_VALIDOS)[number],
      nome: file.name,
      driveFileId: result.driveFileId,
      driveLink: result.driveLink,
      tamanhoBytes: result.tamanhoBytes,
      enviadoPor: session.userId,
    });

    // Se foi a 1ª gravação/foto do doutor, muda status do roteiro
    if (
      (tipo === "gravacao_bruta" || tipo === "foto") &&
      r.roteiro.status === "pendente"
    ) {
      await db
        .update(roteiros)
        .set({ status: "gravado", gravadoEm: new Date(), updatedAt: new Date() })
        .where(and(eq(roteiros.id, roteiroId), eq(roteiros.status, "pendente")));
    }

    await db.insert(eventos).values({
      roteiroId,
      userId: session.userId,
      tipo: "arquivo_adicionado",
      mensagem: `${tipo === "gravacao_bruta" ? "Vídeo" : "Foto"} enviado: ${file.name}`,
    });

    return NextResponse.json({ ok: true, driveLink: result.driveLink });
  } catch (e) {
    const mensagem = e instanceof Error ? e.message : "Erro no upload";
    return NextResponse.json({ error: mensagem }, { status: 500 });
  }
}
