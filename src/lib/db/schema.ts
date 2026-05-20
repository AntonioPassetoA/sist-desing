import {
  pgTable,
  pgEnum,
  uuid,
  text,
  boolean,
  jsonb,
  timestamp,
  bigint,
  date,
  index,
} from "drizzle-orm/pg-core";

/* ----------- Enums ----------- */
export const userRoleEnum = pgEnum("user_role", ["designer", "doutor", "admin"]);

export const roteiroStatusEnum = pgEnum("roteiro_status", [
  "rascunho",
  "pendente",
  "gravado",
  "em_edicao",
  "pronto",
  "publicado",
]);

export const roteiroFormatoEnum = pgEnum("roteiro_formato", [
  "reels",
  "video_institucional",
  "carrossel",
  "foto_unica",
]);

export const roteiroPrioridadeEnum = pgEnum("roteiro_prioridade", ["normal", "urgente"]);

export const arquivoTipoEnum = pgEnum("arquivo_tipo", [
  "referencia",
  "gravacao_bruta",
  "foto",
  "edicao_final",
]);

export const eventoTipoEnum = pgEnum("evento_tipo", [
  "criado",
  "enviado",
  "gravado",
  "editado",
  "aprovado",
  "publicado",
  "arquivo_adicionado",
  "comentario",
]);

/* ----------- Tabelas ----------- */
export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull().unique(),
    nome: text("nome").notNull(),
    role: userRoleEnum("role").notNull(),
    senhaHash: text("senha_hash").notNull(),
    especialidade: text("especialidade"),
    telefone: text("telefone"),
    ativo: boolean("ativo").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("idx_users_role").on(t.role)],
);

export type Cena = { ordem: number; titulo: string; texto: string };

export const roteiros = pgTable(
  "roteiros",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    codigo: text("codigo").notNull().unique(),
    titulo: text("titulo").notNull(),
    cenas: jsonb("cenas").$type<Cena[]>().notNull().default([]),
    formato: roteiroFormatoEnum("formato").notNull(),
    tom: text("tom").array().notNull().default([]),
    observacoes: text("observacoes"),
    status: roteiroStatusEnum("status").notNull().default("rascunho"),
    prioridade: roteiroPrioridadeEnum("prioridade").notNull().default("normal"),
    prazo: date("prazo"),
    doutorId: uuid("doutor_id").notNull().references(() => users.id, { onDelete: "restrict" }),
    designerId: uuid("designer_id").notNull().references(() => users.id, { onDelete: "restrict" }),
    driveFolderId: text("drive_folder_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    gravadoEm: timestamp("gravado_em", { withTimezone: true }),
    finalizadoEm: timestamp("finalizado_em", { withTimezone: true }),
  },
  (t) => [
    index("idx_roteiros_doutor").on(t.doutorId, t.status),
    index("idx_roteiros_designer").on(t.designerId, t.status),
    index("idx_roteiros_status").on(t.status),
  ],
);

export const arquivos = pgTable(
  "arquivos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    roteiroId: uuid("roteiro_id").notNull().references(() => roteiros.id, { onDelete: "cascade" }),
    tipo: arquivoTipoEnum("tipo").notNull(),
    nome: text("nome").notNull(),
    driveFileId: text("drive_file_id").notNull(),
    driveLink: text("drive_link"),
    tamanhoBytes: bigint("tamanho_bytes", { mode: "number" }),
    enviadoPor: uuid("enviado_por").notNull().references(() => users.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("idx_arquivos_roteiro").on(t.roteiroId)],
);

export const eventos = pgTable(
  "eventos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    roteiroId: uuid("roteiro_id").notNull().references(() => roteiros.id, { onDelete: "cascade" }),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    tipo: eventoTipoEnum("tipo").notNull(),
    mensagem: text("mensagem"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("idx_eventos_roteiro").on(t.roteiroId, t.createdAt)],
);

/* ----------- Type helpers ----------- */
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Roteiro = typeof roteiros.$inferSelect;
export type NewRoteiro = typeof roteiros.$inferInsert;
export type Arquivo = typeof arquivos.$inferSelect;
export type Evento = typeof eventos.$inferSelect;
