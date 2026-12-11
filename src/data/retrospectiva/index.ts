import type { Edicao } from "./types";
import { edicao2026 } from "./edicoes/2026";
import { edicaoExemploCompleta } from "./edicoes/exemplo-completo";
import { edicaoExemploParcial } from "./edicoes/exemplo-parcial";

export type { Edicao } from "./types";

/** Todas as edições. Para um novo ano, crie edicoes/AAAA.ts e adicione aqui. */
const TODAS: Edicao[] = [edicao2026, edicaoExemploCompleta, edicaoExemploParcial];

/** Edição exibida em /retrospectiva. */
export const SLUG_EDICAO_ATUAL = "2026";

const emProducao = process.env.NODE_ENV === "production";

export function listarEdicoes(): Edicao[] {
  return TODAS.filter((e) => !(emProducao && e.somenteDesenvolvimento));
}

export function buscarEdicao(slug: string): Edicao | undefined {
  return listarEdicoes().find((e) => e.slug === slug);
}

export function edicaoAtual(): Edicao {
  const edicao = buscarEdicao(SLUG_EDICAO_ATUAL);
  if (!edicao) throw new Error(`Edição atual "${SLUG_EDICAO_ATUAL}" não encontrada.`);
  return edicao;
}
