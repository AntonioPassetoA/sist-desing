"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

type UploadState =
  | { phase: "idle" }
  | { phase: "uploading"; nome: string; progresso: number }
  | { phase: "ok"; nome: string }
  | { phase: "erro"; mensagem: string };

export function UploadArea({ roteiroId }: { roteiroId: string }) {
  const router = useRouter();
  const videoRef = useRef<HTMLInputElement>(null);
  const fotoRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<UploadState>({ phase: "idle" });

  async function enviar(file: File, tipo: "gravacao_bruta" | "foto") {
    setState({ phase: "uploading", nome: file.name, progresso: 0 });

    const form = new FormData();
    form.append("file", file);
    form.append("tipo", tipo);
    form.append("roteiroId", roteiroId);

    try {
      const res = await fetch("/api/arquivos", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) {
        setState({ phase: "erro", mensagem: data.error ?? "Falha no envio" });
        return;
      }
      setState({ phase: "ok", nome: file.name });
      router.refresh();
    } catch {
      setState({ phase: "erro", mensagem: "Erro de conexão" });
    }
  }

  function handlePick(tipo: "gravacao_bruta" | "foto") {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) enviar(file, tipo);
    };
  }

  return (
    <div className="bg-[var(--color-ink)] text-[var(--color-bg)] rounded-2xl p-7 relative overflow-hidden">
      <div
        aria-hidden
        className="absolute -top-12 -right-12 w-52 h-52 pointer-events-none"
        style={{ background: "radial-gradient(circle, rgb(180 59 20 / 0.3), transparent 70%)" }}
      />
      <div className="relative z-10">
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-60 mb-3">
          — Quando terminar de gravar
        </div>
        <h3 className="font-display text-[26px] tracking-[-0.02em] leading-tight mb-3.5">
          Envie seu material pra equipe
        </h3>
        <p className="text-[13px] opacity-70 leading-relaxed mb-5">
          Pode gravar pelo celular mesmo. A equipe edita e te manda a prévia antes de publicar.
        </p>

        <div className="flex flex-col gap-2">
          <input
            ref={videoRef}
            type="file"
            accept="video/*"
            onChange={handlePick("gravacao_bruta")}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => videoRef.current?.click()}
            disabled={state.phase === "uploading"}
            className="flex items-center gap-3 p-3.5 bg-[rgb(242_237_227_/_0.07)] border border-[rgb(242_237_227_/_0.15)] rounded-lg hover:bg-[rgb(242_237_227_/_0.12)] hover:border-[rgb(242_237_227_/_0.3)] text-left transition-colors disabled:opacity-50 cursor-pointer"
          >
            <span className="w-9 h-9 rounded-lg bg-[var(--color-accent)] flex items-center justify-center shrink-0">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <path d="M23 7l-7 5 7 5V7zM1 5h15a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H1V5z" />
              </svg>
            </span>
            <div className="flex flex-col">
              <strong className="font-medium text-sm mb-0.5">Enviar vídeo</strong>
              <span className="text-[11.5px] opacity-60">Do celular ou computador · até 500MB</span>
            </div>
          </button>

          <input
            ref={fotoRef}
            type="file"
            accept="image/*"
            onChange={handlePick("foto")}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fotoRef.current?.click()}
            disabled={state.phase === "uploading"}
            className="flex items-center gap-3 p-3.5 bg-[rgb(242_237_227_/_0.07)] border border-[rgb(242_237_227_/_0.15)] rounded-lg hover:bg-[rgb(242_237_227_/_0.12)] hover:border-[rgb(242_237_227_/_0.3)] text-left transition-colors disabled:opacity-50 cursor-pointer"
          >
            <span className="w-9 h-9 rounded-lg bg-[var(--color-ocean)] flex items-center justify-center shrink-0">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="M21 15l-5-5L5 21" />
              </svg>
            </span>
            <div className="flex flex-col">
              <strong className="font-medium text-sm mb-0.5">Enviar fotos</strong>
              <span className="text-[11.5px] opacity-60">JPG, PNG · até 50MB cada</span>
            </div>
          </button>
        </div>

        {state.phase === "uploading" && (
          <div className="mt-4 text-[12.5px] opacity-80">
            <div className="mb-1.5">Enviando <strong>{state.nome}</strong>…</div>
            <div className="h-1 bg-[rgb(242_237_227_/_0.15)] rounded-full overflow-hidden">
              <div className="h-full bg-[var(--color-accent)] animate-pulse" style={{ width: "60%" }} />
            </div>
          </div>
        )}

        {state.phase === "ok" && (
          <div className="mt-4 text-[12.5px] text-[#7FCBA4]">
            ✓ Enviado! O status do roteiro agora é &ldquo;gravado&rdquo;.
          </div>
        )}

        {state.phase === "erro" && (
          <div className="mt-4 text-[12.5px] text-[#FFA98A] bg-[rgb(180_59_20_/_0.15)] border border-[rgb(180_59_20_/_0.25)] rounded-md px-3 py-2 leading-relaxed">
            {state.mensagem}
          </div>
        )}
      </div>
    </div>
  );
}
