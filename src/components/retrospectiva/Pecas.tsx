"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { Foto as FotoTipo, Midia, Video } from "@/data/retrospectiva/types";
import { formatarNumero } from "@/lib/retrospectiva/format";
import { useContagem, useMovimentoReduzido } from "./hooks";
import s from "./retrospectiva.module.css";

/** Atraso de animação em ms, lido pelo CSS (.revela). */
export function atraso(ms: number): CSSProperties {
  return { "--atraso": `${ms}ms` } as CSSProperties;
}

/** Número que conta até o valor final. Leitores de tela recebem só o valor final. */
export function Numero({ valor, atrasoMs = 0, className }: { valor: number; atrasoMs?: number; className?: string }) {
  const atual = useContagem(valor, atrasoMs);
  return (
    <span className={className}>
      <span aria-hidden="true">{formatarNumero(atual)}</span>
      <span className={s.srOnly}>{formatarNumero(valor)}</span>
    </span>
  );
}

/** URL de uma imagem importada ou de um caminho em /public. */
export function urlDe(src: string | StaticImageData): string {
  return typeof src === "string" ? src : src.src;
}

/** Chave estável para listas de mídias. */
export function chaveMidia(m: Midia): string {
  return urlDe(m.src);
}

export function Foto({
  foto,
  className,
  sizes = "(min-width: 768px) 240px, 45vw",
  prioridade = false,
  style,
}: {
  foto: FotoTipo;
  className?: string;
  sizes?: string;
  prioridade?: boolean;
  style?: CSSProperties;
}) {
  return (
    <div className={`${s.foto} ${className ?? ""}`} style={style}>
      <Image
        src={foto.src}
        alt={foto.alt}
        fill
        sizes={sizes}
        priority={prioridade}
        placeholder={typeof foto.src !== "string" && foto.src.blurDataURL ? "blur" : "empty"}
        style={{ objectFit: "cover", objectPosition: foto.foco ?? "50% 50%" }}
      />
    </div>
  );
}

/** Miniatura de vídeo: toca sem som e em loop; com movimento reduzido, fica parada na capa. */
function VideoMiniatura({ video }: { video: Video }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduzido = useMovimentoReduzido();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduzido) el.pause();
    else el.play().catch(() => {});
  }, [reduzido]);
  return (
    <div className={s.foto}>
      <video
        ref={ref}
        className={s.videoMiniatura}
        src={video.src}
        poster={urlDe(video.poster)}
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
        style={{ objectPosition: video.foco ?? "50% 50%" }}
      />
      <span className={s.seloPlay} aria-hidden="true">
        ▶
      </span>
    </div>
  );
}

/**
 * Foto ou vídeo clicável. Abre a mídia em tela cheia; o vídeo só toca com som
 * depois do toque da pessoa.
 */
export function MidiaMiniatura({
  midia,
  className,
  sizes = "(min-width: 768px) 130px, 30vw",
  style,
}: {
  midia: Midia;
  className?: string;
  sizes?: string;
  style?: CSSProperties;
}) {
  const [aberta, setAberta] = useState(false);
  const rotulo = midia.tipo === "video" ? `Assistir ao vídeo: ${midia.alt}` : `Ampliar foto: ${midia.alt}`;
  return (
    <>
      <button
        type="button"
        className={`${s.midiaBotao} ${className ?? ""}`}
        style={style}
        onClick={() => setAberta(true)}
        aria-label={rotulo}
        data-tipo={midia.tipo ?? "foto"}
      >
        {midia.tipo === "video" ? <VideoMiniatura video={midia} /> : <Foto foto={midia} sizes={sizes} />}
      </button>
      {aberta && <Visualizador midia={midia} onFechar={() => setAberta(false)} />}
    </>
  );
}

/** Mídia em tela cheia, num <dialog> nativo (Esc fecha e o foco volta para a miniatura). */
function Visualizador({ midia, onFechar }: { midia: Midia; onFechar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
  }, []);

  // Eventos de toque não podem chegar à navegação dos stories.
  const parar = (e: React.SyntheticEvent) => e.stopPropagation();

  return createPortal(
    <dialog
      ref={ref}
      className={s.visualizador}
      aria-label={midia.alt}
      onClose={onFechar}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      onPointerDown={parar}
      onPointerUp={parar}
      onKeyDown={parar}
    >
      <div className={s.visualizadorMidia}>
        {midia.tipo === "video" ? (
          <video src={midia.src} poster={urlDe(midia.poster)} controls autoPlay playsInline>
            {midia.alt}
          </video>
        ) : (
          <Image
            src={midia.src}
            alt={midia.alt}
            fill
            sizes="100vw"
            placeholder={typeof midia.src !== "string" && midia.src.blurDataURL ? "blur" : "empty"}
            style={{ objectFit: "contain" }}
          />
        )}
      </div>
      <p className={s.visualizadorLegenda}>{midia.alt}</p>
      <button type="button" className={s.visualizadorFechar} onClick={() => ref.current?.close()} autoFocus>
        Fechar <span aria-hidden="true">✕</span>
      </button>
    </dialog>,
    document.body,
  );
}

/** Motivo gráfico da marca: pontos ligados por uma linha. */
export function Conexao({ className, pontos = 3 }: { className?: string; pontos?: number }) {
  const largura = 240;
  const xs = Array.from({ length: pontos }, (_, i) => 12 + (i * (largura - 24)) / (pontos - 1));
  const ys = xs.map((_, i) => (i % 2 === 0 ? 40 : 14));
  const d = xs
    .map((x, i) => {
      if (i === 0) return `M ${x} ${ys[i]}`;
      const px = xs[i - 1];
      const cx = (px + x) / 2;
      return `C ${cx} ${ys[i - 1]}, ${cx} ${ys[i]}, ${x} ${ys[i]}`;
    })
    .join(" ");
  return (
    <svg className={`${s.conexao} ${className ?? ""}`} viewBox={`0 0 ${largura} 54`} aria-hidden="true" focusable="false">
      <path d={d} pathLength={1} className={s.conexaoLinha} />
      {xs.map((x, i) => (
        <circle key={i} cx={x} cy={ys[i]} r={7} className={s.conexaoPonto} style={atraso(i * 180)} />
      ))}
    </svg>
  );
}

/** Barras de equalizador — elemento gráfico do capítulo de louvor. */
export function Equalizador({ barras = 24, className }: { barras?: number; className?: string }) {
  return (
    <div className={`${s.equalizador} ${className ?? ""}`} aria-hidden="true">
      {Array.from({ length: barras }, (_, i) => (
        <span
          key={i}
          style={{ "--i": i, "--h": `${30 + ((i * 37) % 70)}%` } as CSSProperties}
        />
      ))}
    </div>
  );
}

export function Sobretitulo({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <p className={`${s.sobretitulo} ${s.revela}`} style={style}>
      {children}
    </p>
  );
}
