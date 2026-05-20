/**
 * Seed inicial: cria um designer e dois doutores pra desenvolvimento.
 * Roda com: npm run seed
 */
import bcrypt from "bcryptjs";
import { db } from "./index";
import { users, roteiros, eventos } from "./schema";
import { sql } from "drizzle-orm";

async function main() {
  console.log("Limpando dados de teste antigos…");
  await db.execute(sql`TRUNCATE TABLE eventos, arquivos, roteiros, users RESTART IDENTITY CASCADE`);
  await db.execute(sql`ALTER SEQUENCE roteiro_codigo_seq RESTART WITH 1`);

  const senhaPadrao = await bcrypt.hash("pauta123", 10);

  console.log("Criando usuários…");
  const [ana, carla, renato, juliana] = await db
    .insert(users)
    .values([
      {
        email: "ana@pauta.dev",
        nome: "Ana Soares",
        role: "designer",
        senhaHash: senhaPadrao,
      },
      {
        email: "carla@pauta.dev",
        nome: "Dra. Carla Bittencourt",
        role: "doutor",
        senhaHash: senhaPadrao,
        especialidade: "Odontologia · Estética",
      },
      {
        email: "renato@pauta.dev",
        nome: "Dr. Renato Maia",
        role: "doutor",
        senhaHash: senhaPadrao,
        especialidade: "Ortodontia",
      },
      {
        email: "juliana@pauta.dev",
        nome: "Dra. Juliana Costa",
        role: "doutor",
        senhaHash: senhaPadrao,
        especialidade: "Implantodontia",
      },
    ])
    .returning();

  console.log("Criando roteiros de exemplo…");
  const novosRoteiros = await db
    .insert(roteiros)
    .values([
      {
        titulo: "Lentes de contato dental — vale a pena pra você?",
        formato: "reels",
        tom: ["acolhedor", "educativo"],
        observacoes: "3 cenas · termos simples · encerrar com chamado pra avaliação",
        status: "pendente",
        prioridade: "urgente",
        prazo: "2026-05-22",
        doutorId: carla.id,
        designerId: ana.id,
        cenas: [
          { ordem: 1, titulo: "Abertura", texto: "Você já viu aquele sorriso perfeito de famoso e pensou: 'queria isso pra mim'? As lentes de contato dental existem — mas não são pra todo mundo." },
          { ordem: 2, titulo: "Conteúdo", texto: "Três coisas que poucos te contam: 1) a estrutura do dente precisa estar saudável, 2) é um procedimento irreversível, 3) o resultado depende muito da técnica do dentista." },
          { ordem: 3, titulo: "Encerramento", texto: "Antes de decidir, marca uma avaliação. A gente analisa seu caso e te mostra simulação digital antes de qualquer coisa." },
        ],
      },
      {
        titulo: "Aparelho em adulto — tarde demais? A verdade.",
        formato: "video_institucional",
        tom: ["educativo"],
        observacoes: "Foco em desmistificar idade. Cenário do consultório.",
        status: "pendente",
        prioridade: "normal",
        prazo: "2026-05-21",
        doutorId: renato.id,
        designerId: ana.id,
        cenas: [
          { ordem: 1, titulo: "Abertura", texto: "“Doutor, tô com 45 anos, ainda dá pra usar aparelho?” Essa pergunta eu escuto toda semana." },
          { ordem: 2, titulo: "Conteúdo", texto: "A resposta: sim, dá. O dente se move em qualquer idade. O que muda é o ritmo do tratamento e algumas opções estéticas como o alinhador transparente." },
          { ordem: 3, titulo: "Encerramento", texto: "Não deixa a idade te tirar o sorriso que você sempre quis. Marca uma avaliação ortodôntica." },
        ],
      },
      {
        titulo: "Implante dental — 3 mitos que assustam (sem motivo)",
        formato: "video_institucional",
        tom: ["sério", "educativo"],
        status: "gravado",
        prioridade: "normal",
        prazo: "2026-05-23",
        doutorId: juliana.id,
        designerId: ana.id,
        gravadoEm: new Date(),
        cenas: [
          { ordem: 1, titulo: "Cena 1", texto: "Implante dói? Demora anos? Pode soltar? Hoje eu derrubo três mitos comuns." },
        ],
      },
      {
        titulo: "Clareamento caseiro vs consultório — o que muda?",
        formato: "reels",
        tom: ["educativo", "bem-humorado"],
        status: "em_edicao",
        prioridade: "normal",
        prazo: "2026-05-25",
        doutorId: carla.id,
        designerId: ana.id,
        gravadoEm: new Date(),
        cenas: [],
      },
      {
        titulo: "Bruxismo — você pode estar destruindo seus dentes dormindo",
        formato: "carrossel",
        tom: ["sério"],
        status: "pronto",
        prioridade: "normal",
        doutorId: renato.id,
        designerId: ana.id,
        gravadoEm: new Date(),
        finalizadoEm: new Date(),
        cenas: [],
      },
    ])
    .returning();

  console.log("Criando eventos da timeline…");
  await db.insert(eventos).values(
    novosRoteiros.map((r) => ({
      roteiroId: r.id,
      userId: ana.id,
      tipo: "criado" as const,
      mensagem: "Roteiro criado e enviado pro doutor.",
    })),
  );

  console.log("\nResumo:");
  console.log(`  ${4} usuários · 1 designer + 3 doutores`);
  console.log(`  ${novosRoteiros.length} roteiros nos vários status`);
  console.log("\nUse ana@pauta.dev (designer) ou carla@pauta.dev (doutora). Senha: pauta123");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
