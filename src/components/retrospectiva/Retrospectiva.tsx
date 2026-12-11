"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Edicao } from "@/data/retrospectiva/types";
import { NOME_CAPITULO, camposPendentes, montarSlides, type Slide } from "@/lib/retrospectiva/slides";
import {
  TelaAbertura,
  TelaCidades,
  TelaEncontros,
  TelaKm,
  TelaMusicasTotal,
  TelaObrigado,
  TelaRanking,
  TelaResumo,
} from "./Telas";
import s from "./retrospectiva.module.css";

const DEV = process.env.NODE_ENV !== "production";

export function Retrospectiva({ edicao }: { edicao: Edicao }) {
  const slides = useMemo(() => montarSlides(edicao), [edicao]);
  const pendentes = useMemo(() => (DEV ? camposPendentes(edicao) : []), [edicao]);
  const [indice, setIndice] = useState(0);
  // Muda a cada visita para reiniciar as animações ao rever uma tela.
  const [visita, setVisita] = useState(0);
  const telaRef = useRef<HTMLElement>(null);
  const focarTela = useRef(false);
  const toque = useRef<{ x: number; y: number } | null>(null);

  const total = slides.length;
  const slide = slides[indice];
  const primeira = indice === 0;
  const ultima = indice === total - 1;

  const irPara = useCallback(
    (destino: number, opcoes?: { focar?: boolean }) => {
      const alvo = Math.max(0, Math.min(total - 1, destino));
      if (alvo === indice) return;
      focarTela.current = Boolean(opcoes?.focar);
      setIndice(alvo);
      setVisita((v) => v + 1);
    },
    [indice, total],
  );

  const avancar = useCallback(() => irPara(indice + 1), [indice, irPara]);
  const voltar = useCallback(() => irPara(indice - 1), [indice, irPara]);

  // Quando a navegação parte de um botão que some (ex.: "Rever o ano"), o foco vai para a nova tela.
  useEffect(() => {
    const el = telaRef.current;
    if (el) el.scrollTop = 0;
    if (focarTela.current) {
      focarTela.current = false;
      el?.focus({ preventScroll: true });
    }
  }, [indice]);

  // Setas do teclado.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const alvo = e.target as HTMLElement | null;
      if (alvo?.closest("input, textarea, select, [contenteditable='true']")) return;
      // Com uma foto ou vídeo aberto em tela cheia, as setas não trocam de tela.
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        avancar();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        voltar();
      }
    }
    window.addEventListener("keydown", onKey);
    document.documentElement.dataset.retrospectiva = "pronta";
    return () => window.removeEventListener("keydown", onKey);
  }, [avancar, voltar]);

  // Deslizar para os lados no celular (a rolagem vertical continua livre).
  function onPointerDown(e: React.PointerEvent) {
    if (e.pointerType !== "touch") return;
    toque.current = { x: e.clientX, y: e.clientY };
  }
  function onPointerUp(e: React.PointerEvent) {
    const inicio = toque.current;
    toque.current = null;
    if (!inicio || e.pointerType !== "touch") return;
    const dx = e.clientX - inicio.x;
    const dy = e.clientY - inicio.y;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx < 0) avancar();
    else voltar();
  }

  const rotuloPosicao = `Tela ${indice + 1} de ${total}`;

  return (
    <div className={s.palco} data-capitulo={slide.capitulo}>
      <div className={s.moldura}>
        <header className={s.topo}>
          <div
            className={s.progresso}
            role="progressbar"
            aria-label="Progresso da retrospectiva"
            aria-valuemin={1}
            aria-valuemax={total}
            aria-valuenow={indice + 1}
            aria-valuetext={rotuloPosicao}
          >
            {slides.map((sl, i) => (
              <span
                key={sl.id}
                className={s.segmento}
                data-estado={i < indice ? "visto" : i === indice ? "atual" : "proximo"}
                data-novo-capitulo={i > 0 && slides[i - 1].capitulo !== sl.capitulo ? "" : undefined}
              />
            ))}
          </div>
          <div className={s.topoLinha}>
            <span className={s.marca}>
              conectados <span className={s.marcaAno}>{edicao.ano}</span>
            </span>
            <span className={s.capituloAtual}>{NOME_CAPITULO[slide.capitulo]}</span>
            {edicao.demo && (
              <span className={s.seloDemo} title="Estes números são de demonstração">
                Dados de exemplo
              </span>
            )}
          </div>
        </header>

        <main
          ref={telaRef}
          className={s.rolagem}
          tabIndex={-1}
          aria-roledescription="tela"
          aria-label={`${rotuloPosicao}: ${NOME_CAPITULO[slide.capitulo]}`}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (toque.current = null)}
        >
          <TelaAtual
            key={`${slide.id}-${visita}`}
            slide={slide}
            onAvancar={() => irPara(indice + 1, { focar: true })}
            onReiniciar={() => irPara(0, { focar: true })}
          />
        </main>

        <nav className={s.controles} aria-label="Navegação da retrospectiva">
          <button
            type="button"
            className={s.botaoNav}
            onClick={voltar}
            aria-disabled={primeira}
            data-inativo={primeira ? "" : undefined}
          >
            <span aria-hidden="true">←</span>
            <span className={s.botaoNavTexto}>Voltar</span>
          </button>
          <span className={s.contador} aria-hidden="true">
            {indice + 1} / {total}
          </span>
          <button
            type="button"
            className={s.botaoNav}
            onClick={avancar}
            aria-disabled={ultima}
            data-inativo={ultima ? "" : undefined}
          >
            <span className={s.botaoNavTexto}>Avançar</span>
            <span aria-hidden="true">→</span>
          </button>
        </nav>

        {/* Anuncia a troca de tela para leitores de tela. */}
        <p className={s.srOnly} aria-live="polite" aria-atomic="true">
          {`${rotuloPosicao}. ${slide.rotulo}`}
        </p>
      </div>

      {DEV && pendentes.length > 0 && (
        <aside className={s.avisoDev} aria-label="Aviso de desenvolvimento">
          <strong>Só em desenvolvimento · edição “{edicao.slug}”</strong>
          <span>Sem dado (fica oculto na página): {pendentes.join(", ")}.</span>
        </aside>
      )}
    </div>
  );
}

function TelaAtual({
  slide,
  onAvancar,
  onReiniciar,
}: {
  slide: Slide;
  onAvancar: () => void;
  onReiniciar: () => void;
}) {
  const props = { onAvancar, onReiniciar };
  switch (slide.tipo) {
    case "abertura":
      return <TelaAbertura slide={slide} {...props} />;
    case "encontros":
      return <TelaEncontros slide={slide} {...props} />;
    case "km":
      return <TelaKm slide={slide} {...props} />;
    case "cidades":
      return <TelaCidades slide={slide} {...props} />;
    case "musicas-total":
      return <TelaMusicasTotal slide={slide} {...props} />;
    case "ranking":
      return <TelaRanking slide={slide} {...props} />;
    case "obrigado":
      return <TelaObrigado slide={slide} {...props} />;
    case "resumo":
      return <TelaResumo slide={slide} {...props} />;
  }
}
