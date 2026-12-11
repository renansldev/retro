import type { Edicao } from "../types";

/**
 * Edição de TESTE com todos os campos (fotos de exemplo, execuções por música,
 * playlist). Só existe em desenvolvimento: /retrospectiva/exemplo-completo.
 * Serve para conferir o layout com fotos e o ranking ordenado por execuções.
 */
export const edicaoExemploCompleta: Edicao = {
  slug: "exemplo-completo",
  ano: 2026,
  demo: true,
  somenteDesenvolvimento: true,

  encontros: {
    cultos: 48,
    celulas: 156,
    noitesSemFim: 4,
    gameNights: 5,
    churrascos: 6,
    acampamentos: 1,
    conexoes: 12,
  },

  viagens: {
    totalKm: 312,
    cidades: [
      { nome: "São Carlos", foto: { src: "/retrospectiva/exemplo/sao-carlos.svg", alt: "Foto de exemplo da viagem a São Carlos" } },
      { nome: "Itirapina", foto: { src: "/retrospectiva/exemplo/itirapina.svg", alt: "Foto de exemplo da viagem a Itirapina" } },
    ],
  },

  musicas: {
    total: 87,
    totalRepresenta: "faixas",
    faixas: [
      { titulo: "Música de exemplo nº 1", artista: "Ministério Exemplo", execucoes: 31 },
      { titulo: "Uma música com um título bem mais longo para testar a quebra", artista: "Banda Exemplo", versao: "Ao vivo", execucoes: 27 },
      { titulo: "Música de exemplo nº 3", artista: "Coletivo Exemplo", execucoes: 22 },
      { titulo: "Música de exemplo nº 4", versao: "Versão acústica", execucoes: 18 },
      { titulo: "Música de exemplo nº 5", artista: "Artista Exemplo", execucoes: 15 },
    ],
    playlistUrl: "https://open.spotify.com/",
  },

  fotos: {
    abertura: [
      { src: "/retrospectiva/exemplo/abertura-1.svg", alt: "Foto de exemplo do grupo" },
      { src: "/retrospectiva/exemplo/abertura-2.svg", alt: "Foto de exemplo de um culto" },
      { src: "/retrospectiva/exemplo/abertura-3.svg", alt: "Foto de exemplo de um acampamento" },
    ],
    encontros: {
      cultos: [{ src: "/retrospectiva/exemplo/encontros-1.svg", alt: "Foto de exemplo de um culto" }],
      celulas: [{ src: "/retrospectiva/exemplo/encontros-2.svg", alt: "Foto de exemplo de uma célula" }],
      noitesSemFim: [{ src: "/retrospectiva/exemplo/encontros-3.svg", alt: "Foto de exemplo de uma Noite sem Fim" }],
      churrascos: [{ src: "/retrospectiva/exemplo/encontros-4.svg", alt: "Foto de exemplo de um churrasco" }],
      acampamentos: [{ src: "/retrospectiva/exemplo/encontros-5.svg", alt: "Foto de exemplo de um acampamento" }],
      conexoes: [
        { src: "/retrospectiva/exemplo/encontros-6.svg", alt: "Foto de exemplo de uma Conexão" },
        { src: "/retrospectiva/exemplo/abertura-3.svg", alt: "Outra foto de exemplo de uma Conexão" },
      ],
    },
    louvor: { src: "/retrospectiva/exemplo/abertura-2.svg", alt: "Foto de exemplo do louvor" },
    grupo: { src: "/retrospectiva/exemplo/grupo.svg", alt: "Foto de exemplo do grupo reunido" },
  },
};
