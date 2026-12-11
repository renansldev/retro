"use client";

import { useId, useRef, useState } from "react";
import s from "./retrospectiva.module.css";

type Estado = "inicial" | "painel" | "copiado" | "erro";

function linkAtual() {
  return `${window.location.origin}${window.location.pathname}`;
}

/**
 * "Compartilhar retrospectiva": usa o compartilhamento nativo quando existe.
 * Sem ele (ou se falhar), abre um painel para copiar o link.
 */
export function Compartilhar({ ano }: { ano: number }) {
  const [estado, setEstado] = useState<Estado>("inicial");
  const [link, setLink] = useState("");
  const campoRef = useRef<HTMLInputElement>(null);
  const idPainel = useId();

  async function compartilhar() {
    const url = linkAtual();
    setLink(url);
    const dados = {
      title: `Retrospectiva Conectados ${ano}`,
      text: `Olha a retrospectiva ${ano} do Conectados!`,
      url,
    };
    if (typeof navigator.share === "function" && (!navigator.canShare || navigator.canShare(dados))) {
      try {
        await navigator.share(dados);
        return;
      } catch (erro) {
        // Usuário fechou a folha de compartilhamento: nada a fazer.
        if (erro instanceof DOMException && erro.name === "AbortError") return;
      }
    }
    setEstado("painel");
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(link);
      setEstado("copiado");
    } catch {
      // Sem permissão de área de transferência: seleciona o texto para cópia manual.
      campoRef.current?.select();
      setEstado("erro");
    }
  }

  const painelAberto = estado !== "inicial";

  return (
    <div className={s.compartilhar}>
      <button
        type="button"
        className={s.botaoPrimario}
        onClick={compartilhar}
        aria-expanded={painelAberto}
        aria-controls={idPainel}
      >
        Compartilhar retrospectiva
        <span aria-hidden="true">↗</span>
      </button>

      <div id={idPainel} className={s.painelLink} hidden={!painelAberto}>
        <label className={s.painelRotulo} htmlFor={`${idPainel}-campo`}>
          Link da retrospectiva
        </label>
        <div className={s.painelLinha}>
          <input
            ref={campoRef}
            id={`${idPainel}-campo`}
            className={s.painelCampo}
            readOnly
            value={link}
            onFocus={(e) => e.currentTarget.select()}
          />
          <button type="button" className={s.botaoCopiar} onClick={copiar}>
            {estado === "copiado" ? "Copiado!" : "Copiar link"}
          </button>
        </div>
        <p className={s.painelStatus} role="status">
          {estado === "copiado" && "Link copiado. É só colar onde quiser."}
          {estado === "erro" && "Não deu para copiar automaticamente. O link está selecionado: use Ctrl+C ou segure para copiar."}
        </p>
      </div>
    </div>
  );
}
