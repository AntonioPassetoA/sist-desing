/**
 * Integração com o Google Drive.
 *
 * Estado: aguarda credenciais OAuth da conta da empresa.
 * Quando GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN e
 * DRIVE_ROOT_FOLDER_ID estiverem preenchidos no .env.local, os uploads
 * passam a ser feitos no Drive.
 */
import { google } from "googleapis";
import { Readable } from "node:stream";

export type UploadResult = {
  driveFileId: string;
  driveLink: string;
  tamanhoBytes: number;
};

export function driveConfigurado(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET &&
      process.env.GOOGLE_REFRESH_TOKEN &&
      process.env.DRIVE_ROOT_FOLDER_ID,
  );
}

function getDriveClient() {
  const oauth2 = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI,
  );
  oauth2.setCredentials({ refresh_token: process.env.GOOGLE_REFRESH_TOKEN });
  return google.drive({ version: "v3", auth: oauth2 });
}

/** Cria (ou retorna) uma subpasta com determinado nome dentro da pasta-raiz. */
async function garantirPasta(nome: string): Promise<string> {
  const drive = getDriveClient();
  const root = process.env.DRIVE_ROOT_FOLDER_ID!;

  const existing = await drive.files.list({
    q: `'${root}' in parents and name='${nome.replace(/'/g, "\\'")}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
    fields: "files(id, name)",
    pageSize: 1,
  });

  if (existing.data.files && existing.data.files.length > 0) {
    return existing.data.files[0].id!;
  }

  const created = await drive.files.create({
    requestBody: {
      name: nome,
      mimeType: "application/vnd.google-apps.folder",
      parents: [root],
    },
    fields: "id",
  });
  return created.data.id!;
}

/** Faz upload de um File da Web (vindo de FormData) para a pasta do roteiro. */
export async function uploadParaDrive(opts: {
  file: File;
  roteiroCodigo: string;
  doutorNome: string;
}): Promise<UploadResult> {
  if (!driveConfigurado()) {
    throw new Error(
      "Google Drive ainda não configurado. Preencha GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN e DRIVE_ROOT_FOLDER_ID no .env.local.",
    );
  }

  const drive = getDriveClient();
  const subpasta = await garantirPasta(`${opts.doutorNome} — ${opts.roteiroCodigo}`);

  const buffer = Buffer.from(await opts.file.arrayBuffer());
  const stream = Readable.from(buffer);

  const res = await drive.files.create({
    requestBody: {
      name: opts.file.name,
      parents: [subpasta],
    },
    media: {
      mimeType: opts.file.type || "application/octet-stream",
      body: stream,
    },
    fields: "id, webViewLink, size",
  });

  return {
    driveFileId: res.data.id!,
    driveLink: res.data.webViewLink ?? "",
    tamanhoBytes: Number(res.data.size ?? buffer.length),
  };
}
