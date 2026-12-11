import type { Edicao } from "../types";

/**
 * Edição de TESTE com dados parciais — só existe em desenvolvimento.
 * Abra em /retrospectiva/exemplo-parcial para conferir como a página
 * se comporta com métricas faltando, zeros confirmados, poucas músicas,
 * ranking sem contagem de execuções e nenhuma foto.
 */
export const edicaoExemploParcial: Edicao = {
  slug: "exemplo-parcial",
  ano: 2025,
  demo: true,
  somenteDesenvolvimento: true,

  encontros: {
    cultos: null, // não preenchido → some
    celulas: null,
    noitesSemFim: 0, // zero confirmado → aparece
    gameNights: null,
    churrascos: "Vários", // texto no lugar do número
    acampamentos: 1, // testa o singular
    conexoes: null,
  },

  viagens: {
    totalKm: null, // sem distância → só a tela das cidades
    cidades: [{ nome: "Itirapina" }], // testa "1 cidade"
  },

  musicas: {
    total: 1,
    totalRepresenta: "execucoes",
    // Sem `execucoes` → usa a ordem da equipe e o título "As músicas que marcaram nosso ano"
    faixas: [
      { titulo: "Música de exemplo A", artista: "Artista Exemplo" },
      { titulo: "Música de exemplo B" },
      { titulo: "Música de exemplo C", versao: "Ao vivo" },
    ],
  },
};
