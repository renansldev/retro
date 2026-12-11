import { describe, expect, it } from "vitest";
import type { Edicao } from "../../data/retrospectiva/types";
import { edicao2026 } from "../../data/retrospectiva/edicoes/2026";
import { edicaoExemploParcial } from "../../data/retrospectiva/edicoes/exemplo-parcial";
import { contagem, formatarNumero, listaNatural } from "./format";
import { fraseTotalMusicas, montarResumo, montarSlides, rankingDe, textoMetrica } from "./slides";

const tipos = (e: Edicao) => montarSlides(e).map((s) => s.tipo);

describe("formatação pt-BR", () => {
  it("formata milhares e decimais", () => {
    expect(formatarNumero(1240)).toBe("1.240");
    expect(formatarNumero(12.5)).toBe("12,5");
  });
  it("usa singular só para 1", () => {
    expect(contagem(0, "culto", "cultos")).toBe("0 cultos");
    expect(contagem(1, "culto", "cultos")).toBe("1 culto");
    expect(contagem(2, "Noite sem Fim", "Noites sem Fim")).toBe("2 Noites sem Fim");
  });
  it("junta listas", () => {
    expect(listaNatural(["São Carlos", "Itirapina"])).toBe("São Carlos e Itirapina");
  });
});

describe("edição completa", () => {
  it("monta todos os capítulos na ordem do roteiro", () => {
    expect(tipos(edicao2026)).toEqual([
      "abertura",
      "encontros",
      "encontros",
      "km",
      "cidades",
      "musicas-total",
      "ranking",
      "obrigado",
      "resumo",
    ]);
  });
  it("deriva a quantidade de cidades da lista", () => {
    expect(montarResumo(edicao2026).cidades).toEqual(["São Carlos", "Itirapina"]);
  });
  it("usa os números oficiais, o nome Conectados e o texto 'Muitos'", () => {
    const r = montarResumo(edicao2026);
    expect(r.metricas.map(textoMetrica)).toEqual([
      "36 Conectados",
      "11 células",
      "2 Noites sem Fim",
      "3 Game Nights",
      "Muitos churrascos",
      "2 acampamentos",
      "7 conexões",
    ]);
    expect(r.metricas.find((m) => m.chave === "conexoes")?.detalhe).toEqual([
      "Novo Mundo",
      "Recanto Alvorada",
      "Planalto",
      "Nações",
    ]);
    expect(r.km).toBe(448);
    expect(r.primeiraMusica?.titulo).toBe("Canção de Simeão");
  });
  it("sem contagem por música, mantém a ordem da equipe", () => {
    const { faixas, porExecucoes } = rankingDe(edicao2026.musicas);
    expect(porExecucoes).toBe(false);
    expect(faixas.map((f) => f.titulo)).toEqual([
      "Canção de Simeão",
      "Não Há Amor Igual",
      "Hebreus 1",
      "Tua Presença Vale Mais",
      "Cristo",
    ]);
  });
});

describe("edição parcial", () => {
  const slides = montarSlides(edicaoExemploParcial);

  it("omite métricas vazias, preserva zero confirmado e aceita texto", () => {
    const enc = slides.filter((s) => s.tipo === "encontros");
    expect(enc).toHaveLength(2);
    if (enc[0].tipo !== "encontros" || enc[1].tipo !== "encontros") throw new Error();
    expect(enc[0].metricas.map(textoMetrica)).toEqual(["0 Noites sem Fim"]);
    expect(enc[1].metricas.map(textoMetrica)).toEqual(["Vários churrascos", "1 acampamento"]);
    expect(enc[0].titulo).toBe("Quanta coisa a gente viveu junto.");
  });

  it("texto em branco conta como não preenchido", () => {
    const e: Edicao = { ...edicaoExemploParcial, encontros: { ...edicaoExemploParcial.encontros, churrascos: "  " } };
    expect(montarResumo(e).metricas.map((m) => m.chave)).toEqual(["noitesSemFim", "acampamentos"]);
  });

  it("sem km, o título da viagem vai para a tela das cidades", () => {
    expect(slides.some((s) => s.tipo === "km")).toBe(false);
    const cidades = slides.find((s) => s.tipo === "cidades");
    expect(cidades && cidades.tipo === "cidades" && cidades.titulo).toBe("Vocês viajaram bastante");
  });

  it("sem execuções, mantém a ordem da equipe e muda o título", () => {
    const r = slides.find((s) => s.tipo === "ranking");
    if (!r || r.tipo !== "ranking") throw new Error();
    expect(r.porExecucoes).toBe(false);
    expect(r.titulo).toBe("As músicas que marcaram nosso ano");
    expect(r.faixas.map((f) => f.titulo)).toEqual(["Música de exemplo A", "Música de exemplo B", "Música de exemplo C"]);
  });

  it("pula a segunda tela de encontros quando ela está vazia e o capítulo inteiro quando tudo é nulo", () => {
    const vazia: Edicao = {
      ...edicaoExemploParcial,
      encontros: { cultos: null, celulas: null, noitesSemFim: null, gameNights: null, churrascos: null, acampamentos: null, conexoes: null },
      viagens: { totalKm: null, cidades: [] },
      musicas: { total: null, totalRepresenta: "faixas", faixas: [] },
    };
    expect(tipos(vazia)).toEqual(["abertura", "obrigado", "resumo"]);
  });
});

describe("ranking", () => {
  it("ordena por execuções quando todas as faixas têm o número", () => {
    const { faixas, porExecucoes } = rankingDe({
      total: null,
      totalRepresenta: "faixas",
      faixas: [
        { titulo: "B", execucoes: 3 },
        { titulo: "A", execucoes: 9 },
        { titulo: "C", execucoes: 3 },
      ],
    });
    expect(porExecucoes).toBe(true);
    expect(faixas.map((f) => `${f.posicao}${f.titulo}`)).toEqual(["1A", "2B", "3C"]);
  });
  it("limita a cinco faixas", () => {
    const { faixas } = rankingDe({
      total: null,
      totalRepresenta: "faixas",
      faixas: Array.from({ length: 7 }, (_, i) => ({ titulo: `M${i}` })),
    });
    expect(faixas).toHaveLength(5);
  });
});

describe("frase do total de músicas", () => {
  it("faixas diferentes", () => {
    const f = fraseTotalMusicas(87, "faixas");
    expect(`${f.antes} ${f.numero} ${f.depois}`).toBe("Foram 87 músicas diferentes tocadas ao longo do ano");
  });
  it("execuções viram louvores ministrados, com singular", () => {
    const f = fraseTotalMusicas(147, "execucoes");
    expect(`${f.antes} ${f.numero} ${f.depois}`).toBe("Foram 147 louvores ministrados ao longo do ano");
    expect(f.nota).toMatch(/repetições/);
    const um = fraseTotalMusicas(1, "execucoes");
    expect(`${um.antes} ${um.numero} ${um.depois}`).toBe("Foi 1 louvor ministrado ao longo do ano");
  });
});
