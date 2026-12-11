import type { Cidade, Edicao, Encontros, Faixa, Foto, Midia, Musicas } from "../../data/retrospectiva/types";
import { contagem, formatarNumero, plural } from "./format";

export type Capitulo = "abertura" | "encontros" | "viagens" | "louvor" | "encerramento";

export const NOME_CAPITULO: Record<Capitulo, string> = {
  abertura: "Abertura",
  encontros: "Encontros",
  viagens: "Viagens",
  louvor: "Louvor",
  encerramento: "Encerramento",
};

export type Metrica = {
  chave: keyof Encontros;
  /** Número, ou texto quando não há número exato ("Muitos"). */
  valor: number | string;
  singular: string;
  plural: string;
  detalhe?: string[];
  /** Até duas fotos/vídeos desse tipo de encontro. */
  midias?: Midia[];
};

/** Rótulo da métrica: texto usa sempre o plural ("Muitos churrascos"). */
export function rotuloMetrica(m: Metrica): string {
  return typeof m.valor === "number" ? plural(m.valor, m.singular, m.plural) : m.plural;
}

/** "36 Conectados", "1 acampamento", "Muitos churrascos". */
export function textoMetrica(m: Metrica): string {
  return typeof m.valor === "number" ? contagem(m.valor, m.singular, m.plural) : `${m.valor} ${m.plural}`;
}

export type FaixaRanking = Faixa & { posicao: number };

export type Resumo = {
  ano: number;
  metricas: Metrica[];
  km: number | null;
  cidades: string[];
  primeiraMusica: FaixaRanking | null;
  foto?: Foto;
};

type Base = { id: string; capitulo: Capitulo; rotulo: string };

export type Slide = Base &
  (
    | { tipo: "abertura"; ano: number; fotos: Foto[] }
    | { tipo: "encontros"; titulo: string; metricas: Metrica[] }
    | { tipo: "km"; titulo: string; km: number }
    | { tipo: "cidades"; titulo?: string; cidades: Cidade[] }
    | { tipo: "musicas-total"; titulo: string; total: number; representa: Musicas["totalRepresenta"]; foto?: Foto }
    | { tipo: "ranking"; titulo: string; faixas: FaixaRanking[]; porExecucoes: boolean; playlistUrl?: string }
    | { tipo: "obrigado"; ano: number; foto?: Foto }
    | { tipo: "resumo"; resumo: Resumo }
  );

/** Ordem e rótulos das contagens, divididas nas duas telas de encontros. */
const ROTULOS_ENCONTROS: [keyof Encontros, string, string][][] = [
  [
    ["cultos", "Conectados", "Conectados"],
    ["celulas", "célula", "células"],
    ["noitesSemFim", "Noite sem Fim", "Noites sem Fim"],
    ["gameNights", "Game Night", "Game Nights"],
  ],
  [
    ["churrascos", "churrasco", "churrascos"],
    ["acampamentos", "acampamento", "acampamentos"],
    ["conexoes", "conexão", "conexões"],
  ],
];

export const MAX_FAIXAS = 5;

/** Mantém só o que foi preenchido (zero confirmado continua; texto vazio some). */
function metricasDe(edicao: Edicao, grupo: [keyof Encontros, string, string][]): Metrica[] {
  return grupo.flatMap(([chave, singular, pluralForm]) => {
    const bruto = edicao.encontros[chave];
    const valor = typeof bruto === "string" ? bruto.trim() : bruto;
    const preenchido = typeof valor === "number" ? Number.isFinite(valor) : Boolean(valor);
    if (!preenchido || valor === null) return [];
    const detalhe = edicao.detalhesEncontros?.[chave]?.filter((d) => d.trim());
    const midias = edicao.fotos?.encontros?.[chave]?.slice(0, 2);
    return [
      {
        chave,
        valor,
        singular,
        plural: pluralForm,
        ...(detalhe?.length ? { detalhe } : {}),
        ...(midias?.length ? { midias } : {}),
      },
    ];
  });
}

export function rankingDe(musicas: Musicas): { faixas: FaixaRanking[]; porExecucoes: boolean } {
  const validas = musicas.faixas.filter((f) => f.titulo?.trim());
  const porExecucoes =
    validas.length > 0 && validas.every((f) => typeof f.execucoes === "number" && Number.isFinite(f.execucoes));
  // sort é estável: empates mantêm a ordem indicada pela equipe.
  const ordenadas = porExecucoes ? [...validas].sort((a, b) => b.execucoes! - a.execucoes!) : validas;
  return {
    porExecucoes,
    faixas: ordenadas.slice(0, MAX_FAIXAS).map((f, i) => ({ ...f, posicao: i + 1 })),
  };
}

export function tituloMusicas(porExecucoes: boolean): string {
  return porExecucoes ? "A trilha sonora do nosso ano" : "As músicas que marcaram nosso ano";
}

/** Frase da tela do total de músicas, conforme o que o número representa. */
export function fraseTotalMusicas(total: number, representa: Musicas["totalRepresenta"]) {
  const um = Math.abs(total) === 1;
  if (representa === "faixas") {
    return {
      antes: um ? "Foi" : "Foram",
      numero: formatarNumero(total),
      depois: um ? "música tocada ao longo do ano" : "músicas diferentes tocadas ao longo do ano",
      nota: null as string | null,
    };
  }
  return {
    antes: um ? "Foi" : "Foram",
    numero: formatarNumero(total),
    depois: `${plural(total, "louvor ministrado", "louvores ministrados")} ao longo do ano`,
    nota: um ? null : "contando as repetições: muitas músicas voltaram, muitas foram novas",
  };
}

export function montarResumo(edicao: Edicao): Resumo {
  const { faixas } = rankingDe(edicao.musicas);
  return {
    ano: edicao.ano,
    metricas: ROTULOS_ENCONTROS.flatMap((g) => metricasDe(edicao, g)),
    km: typeof edicao.viagens.totalKm === "number" ? edicao.viagens.totalKm : null,
    cidades: edicao.viagens.cidades.map((c) => c.nome).filter(Boolean),
    primeiraMusica: faixas[0] ?? null,
    foto: edicao.fotos?.grupo,
  };
}

/** Monta a sequência de telas, pulando o que não tem dado. */
export function montarSlides(edicao: Edicao): Slide[] {
  const slides: Slide[] = [];

  slides.push({
    id: "abertura",
    capitulo: "abertura",
    rotulo: `Retrospectiva Conectados ${edicao.ano}`,
    tipo: "abertura",
    ano: edicao.ano,
    fotos: (edicao.fotos?.abertura ?? []).slice(0, 4),
  });

  // 2. Encontros — duas telas, cada uma só aparece se tiver algum número.
  let introUsada = false;
  ROTULOS_ENCONTROS.forEach((grupo, i) => {
    const metricas = metricasDe(edicao, grupo);
    if (metricas.length === 0) return;
    const titulo = introUsada ? "E teve mais…" : "Quanta coisa a gente viveu junto.";
    introUsada = true;
    slides.push({
      id: `encontros-${i + 1}`,
      capitulo: "encontros",
      rotulo: `${titulo} ${metricas.map(textoMetrica).join(", ")}`,
      tipo: "encontros",
      titulo,
      metricas,
    });
  });

  // 3. Viagens
  const tituloViagens = "Vocês viajaram bastante";
  const km = edicao.viagens.totalKm;
  const cidades = edicao.viagens.cidades.filter((c) => c.nome?.trim());
  if (typeof km === "number" && Number.isFinite(km)) {
    slides.push({
      id: "viagens-km",
      capitulo: "viagens",
      rotulo: `${tituloViagens}. Percorremos ${formatarNumero(km)} km`,
      tipo: "km",
      titulo: tituloViagens,
      km,
    });
  }
  if (cidades.length > 0) {
    const semKm = !slides.some((s) => s.tipo === "km");
    slides.push({
      id: "viagens-cidades",
      capitulo: "viagens",
      rotulo: `Estivemos em ${contagem(cidades.length, "cidade", "cidades")}: ${cidades.map((c) => c.nome).join(", ")}`,
      tipo: "cidades",
      titulo: semKm ? tituloViagens : undefined,
      cidades,
    });
  }

  // 4. Louvor
  const { faixas, porExecucoes } = rankingDe(edicao.musicas);
  const tituloLouvor = tituloMusicas(porExecucoes);
  const total = edicao.musicas.total;
  if (typeof total === "number" && Number.isFinite(total)) {
    const f = fraseTotalMusicas(total, edicao.musicas.totalRepresenta);
    slides.push({
      id: "louvor-total",
      capitulo: "louvor",
      rotulo: `${f.antes} ${f.numero} ${f.depois}`,
      tipo: "musicas-total",
      titulo: tituloLouvor,
      total,
      representa: edicao.musicas.totalRepresenta,
      foto: edicao.fotos?.louvor,
    });
  }
  if (faixas.length > 0) {
    slides.push({
      id: "louvor-ranking",
      capitulo: "louvor",
      rotulo: `${tituloLouvor}. Em primeiro lugar: ${faixas[0].titulo}`,
      tipo: "ranking",
      titulo: tituloLouvor,
      faixas,
      porExecucoes,
      playlistUrl: edicao.musicas.playlistUrl?.trim() || undefined,
    });
  }

  // 5. Encerramento
  slides.push({
    id: "obrigado",
    capitulo: "encerramento",
    rotulo: "Obrigado por viver esse ano com a gente.",
    tipo: "obrigado",
    ano: edicao.ano,
    foto: edicao.fotos?.grupo,
  });
  slides.push({
    id: "resumo",
    capitulo: "encerramento",
    rotulo: `Resumo da retrospectiva ${edicao.ano}`,
    tipo: "resumo",
    resumo: montarResumo(edicao),
  });

  return slides;
}

/** Campos ainda vazios — usado no aviso que só aparece em desenvolvimento. */
export function camposPendentes(edicao: Edicao): string[] {
  const pendentes: string[] = [];
  for (const grupo of ROTULOS_ENCONTROS)
    for (const [chave, , pluralForm] of grupo) if (edicao.encontros[chave] === null) pendentes.push(pluralForm);
  if (edicao.viagens.totalKm === null) pendentes.push("quilômetros");
  if (edicao.viagens.cidades.length === 0) pendentes.push("cidades");
  if (edicao.musicas.total === null) pendentes.push("total de músicas");
  if (edicao.musicas.faixas.length < MAX_FAIXAS)
    pendentes.push(`músicas do ranking (${edicao.musicas.faixas.length}/${MAX_FAIXAS})`);
  if (!edicao.musicas.playlistUrl) pendentes.push("playlist (opcional)");
  if (!edicao.fotos) pendentes.push("fotos (opcional)");
  return pendentes;
}
