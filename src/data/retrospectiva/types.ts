/**
 * Formato de uma edição da Retrospectiva Conectados.
 *
 * Convenção dos números:
 * - `null`  → ainda não preenchido. A métrica some da versão pública.
 * - `0`     → zero confirmado pela equipe. A métrica aparece como "0".
 */

import type { StaticImageData } from "next/image";

/**
 * Foto. `src` pode ser um import (recomendado, ex.: `import x from "../assets/x.jpeg"`)
 * ou um caminho em /public (ex.: "/retrospectiva/2026/foto.jpg").
 */
export type Foto = {
  tipo?: "foto";
  src: string | StaticImageData;
  /** Descrição curta para leitores de tela. Ex.: "Grupo reunido no acampamento". */
  alt: string;
  /** Ponto focal opcional para o recorte (CSS object-position). Ex.: "50% 30%". */
  foco?: string;
};

/**
 * Uma contagem: número, `null` (não preenchido) ou um texto curto
 * quando não há número exato (ex.: "Muitos" → "Muitos churrascos").
 */
export type Contagem = number | string | null;

/** Vídeo curto. Precisa estar em /public (ex.: "/retrospectiva/2026/video.mp4"). */
export type Video = {
  tipo: "video";
  src: string;
  /** Imagem de capa, mostrada antes de tocar e com movimento reduzido. */
  poster: string | StaticImageData;
  alt: string;
  foco?: string;
};

export type Midia = Foto | Video;

export type Encontros = {
  /** Exibido como "Conectados" (o culto do grupo). */
  cultos: Contagem;
  celulas: Contagem;
  noitesSemFim: Contagem;
  gameNights: Contagem;
  churrascos: Contagem;
  acampamentos: Contagem;
  conexoes: Contagem;
};

export type Cidade = {
  nome: string;
  /** Quantas vezes o grupo foi à cidade. Acima de 1, aparece "2 viagens". A contagem de cidades não muda. */
  visitas?: number;
  /** Uma foto da viagem para essa cidade (opcional). */
  foto?: Foto;
};

export type Faixa = {
  titulo: string;
  artista?: string;
  /** Ex.: "Ao vivo", "Versão acústica". */
  versao?: string;
  /**
   * Quantas vezes a faixa foi tocada no ano.
   * Se TODAS as faixas tiverem esse número, o ranking é ordenado por ele
   * e a seção vira "A trilha sonora do nosso ano".
   */
  execucoes?: number;
};

export type Musicas = {
  /** Total informado pela equipe. `null` esconde a tela do total. */
  total: number | null;
  /**
   * O que o total representa — confirme com a equipe de louvor:
   * - "faixas": quantidade de músicas DIFERENTES tocadas no ano;
   * - "execucoes": quantidade de vezes que músicas foram tocadas (com repetições).
   */
  totalRepresenta: "faixas" | "execucoes";
  /**
   * Até cinco faixas, na ordem da 1ª para a 5ª colocada.
   * Sem `execucoes` em todas, a ordem escrita aqui é a ordem exibida.
   */
  faixas: Faixa[];
  /** Link opcional da playlist (Spotify, YouTube Music, Deezer...). */
  playlistUrl?: string;
};

export type Edicao = {
  /** Identificador usado na URL: /retrospectiva/{slug}. */
  slug: string;
  ano: number;
  /**
   * `true` enquanto os números forem de demonstração.
   * Exibe o selo "Dados de exemplo" em qualquer ambiente.
   * Troque para `false` quando os dados oficiais estiverem preenchidos.
   */
  demo: boolean;
  /** Edições só para desenvolvimento ficam fora do build de produção. */
  somenteDesenvolvimento?: boolean;
  encontros: Encontros;
  /** Complemento opcional exibido abaixo de uma contagem (ex.: os bairros das conexões). */
  detalhesEncontros?: Partial<Record<keyof Encontros, string[]>>;
  viagens: {
    /** Distância total informada pela equipe, em km. */
    totalKm: number | null;
    /** Cidades visitadas, na ordem do percurso. A contagem vem desta lista. */
    cidades: Cidade[];
  };
  musicas: Musicas;
  fotos?: {
    /** 2 a 4 fotos para a montagem da abertura. */
    abertura?: Foto[];
    /** Fotos ou vídeos ao lado de cada número dos encontros (até 2 por número). */
    encontros?: Partial<Record<keyof Encontros, Midia[]>>;
    /** Foto do capítulo de louvor. */
    louvor?: Foto;
    /** Foto coletiva do grupo, usada no encerramento. */
    grupo?: Foto;
  };
};
