import type { Edicao } from "../types";
import acampamento from "../../assets/Acampamento.jpeg";
import gameNightCapa from "../../assets/game_night_capa.jpg";
import itirapina from "../../assets/Itirapina.jpeg";
import louvores from "../../assets/Louvores.jpeg";
import noiteSemFim from "../../assets/Noite_sem_Fim.jpeg";
import novoMundo from "../../assets/Novo_Mundo.jpeg";
import planalto from "../../assets/Planalto.jpeg";

/**
 * ============================================================
 *  RETROSPECTIVA CONECTADOS 2026 — EDIÇÃO OFICIAL
 * ============================================================
 *
 *  Números informados pela equipe em 11/12/2026.
 *
 *  Convenções:
 *   - `null`  → ainda não levantado (some da página)
 *   - `0`     → zero confirmado (aparece)
 *   - texto   → quando não há número exato (ex.: "Muitos")
 *
 *  Mídias: fotos em src/data/assets (importadas abaixo); vídeos em
 *  public/retrospectiva/2026/ (precisam ser servidos como arquivo).
 *  `foco` ajusta o recorte (CSS object-position: "horizontal vertical").
 *
 *  Ainda opcionais:
 *   - playlistUrl: link da playlist, se houver;
 *   - execucoes por música: se a equipe tiver a contagem, o ranking
 *     passa a ser ordenado por ela.
 */
export const edicao2026: Edicao = {
  slug: "2026",
  ano: 2026,
  demo: false,

  encontros: {
    cultos: 36, // exibido como "Conectados"
    celulas: 11,
    noitesSemFim: 2,
    gameNights: 3,
    churrascos: "Muitos",
    acampamentos: 2,
    conexoes: 7,
  },

  detalhesEncontros: {
    conexoes: ["Novo Mundo", "Recanto Alvorada", "Planalto", "Nações"],
  },

  viagens: {
    totalKm: 448, // 311 km + 137 km da segunda ida a Itirapina
    cidades: [
      { nome: "São Carlos" },
      {
        nome: "Itirapina",
        visitas: 2,
        foto: { src: itirapina, alt: "O grupo reunido e sorrindo diante do palco, em Itirapina", foco: "50% 40%" },
      },
    ],
  },

  musicas: {
    // 147 louvores ministrados no ano, contando repetições.
    total: 147,
    totalRepresenta: "execucoes",
    // As mais tocadas, na ordem informada pela equipe (sem contagem por música).
    faixas: [
      { titulo: "Canção de Simeão", artista: "Drops" },
      { titulo: "Não Há Amor Igual", artista: "Morada" },
      { titulo: "Hebreus 1", artista: "Os Bravos" },
      { titulo: "Tua Presença Vale Mais", artista: "Os Bravos" },
      { titulo: "Cristo", artista: "Alessandro Vilas Boas" },
    ],
  },

  fotos: {
    abertura: [
      { src: itirapina, alt: "O grupo reunido diante do palco, em Itirapina", foco: "50% 40%" },
      { src: planalto, alt: "O grupo lotando a sala na Conexão do Planalto", foco: "50% 60%" },
      { src: noiteSemFim, alt: "A galera sentada no chão jogando na Noite sem Fim", foco: "50% 70%" },
    ],
    encontros: {
      noitesSemFim: [
        { src: noiteSemFim, alt: "A galera sentada no chão, em roda, jogando na Noite sem Fim", foco: "50% 70%" },
      ],
      gameNights: [
        {
          tipo: "video",
          src: "/retrospectiva/2026/game-night.mp4",
          poster: gameNightCapa,
          alt: "Vídeo da Game Night: brincadeira no palco com a galera assistindo",
          foco: "50% 60%",
        },
      ],
      acampamentos: [
        { src: acampamento, alt: "O grupo todo reunido em frente à catedral, no acampamento", foco: "50% 66%" },
      ],
      conexoes: [
        { src: novoMundo, alt: "Parte do grupo abraçada no palco, na Conexão do Novo Mundo", foco: "50% 40%" },
        { src: planalto, alt: "O grupo lotando a sala na Conexão do Planalto", foco: "50% 60%" },
      ],
    },
    louvor: { src: louvores, alt: "Rapaz cantando e tocando violão durante o louvor", foco: "45% 28%" },
    grupo: { src: acampamento, alt: "O grupo todo reunido em frente à catedral, no acampamento", foco: "50% 66%" },
  },
};
