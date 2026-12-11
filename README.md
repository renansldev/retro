# Conectados

Site do grupo Conectados. Módulo disponível: **Retrospectiva** (`/retrospectiva`).

```bash
npm install
npm run dev        # http://localhost:3000/retrospectiva
npm test           # regras de dados (vitest)
npm run test:e2e   # fluxo completo no celular e no desktop (Playwright)
```

> Para o Playwright usar o Chrome ou o Edge já instalados: `PW_CHANNEL=chrome npm run test:e2e`
> (ou rode `npx playwright install chromium` uma vez). Se já houver um `npm run dev` aberto,
> use `PW_PORT=3000` para os testes usarem esse servidor.

## Retrospectiva — como preencher a edição oficial

Arquivo: **`src/data/retrospectiva/edicoes/2026.ts`**

| Campo | O que colocar |
| --- | --- |
| `demo` | `true` mostra o selo "Dados de exemplo". Troque para `false` ao publicar os dados reais. |
| `encontros.*` | As contagens (Conectados, células, Noites sem Fim, Game Nights, churrascos, acampamentos, conexões). `null` = ainda não levantado (some da página). `0` = zero confirmado (aparece). Sem número exato, use um texto curto: `"Muitos"` vira "Muitos churrascos". `cultos` aparece como "Conectados". |
| `detalhesEncontros` | Opcional: lista exibida abaixo de uma contagem (ex.: os bairros das conexões). |
| `viagens.totalKm` | Distância total informada pela equipe. |
| `viagens.cidades` | Cidades na ordem do percurso. A quantidade ("2 cidades") vem desta lista. Foto opcional por cidade. |
| `musicas.total` | Total de músicas do ano. |
| `musicas.totalRepresenta` | `"faixas"` (músicas diferentes) ou `"execucoes"` (vezes tocadas, com repetições). Muda o texto da tela. |
| `musicas.faixas` | Até 5, da 1ª para a 5ª. Se **todas** tiverem `execucoes`, o ranking é ordenado por esse número e a seção se chama "A trilha sonora do nosso ano". Sem isso, vale a ordem escrita e a seção vira "As músicas que marcaram nosso ano". |
| `musicas.playlistUrl` | Opcional: mostra o botão "Ouvir a playlist". |
| `fotos` | Opcional (sem fotos, a página usa elementos gráficos). `abertura`: 2 a 4 fotos da montagem. `encontros`: fotos ou vídeos por número (ex.: `conexoes: [...]`, até 2). `louvor`: foto do capítulo de louvor. `grupo`: foto coletiva do encerramento e do card. Cada cidade também aceita `foto`. |

### Fotos e vídeos

- **Fotos**: coloque em `src/data/assets/` e importe no arquivo da edição (`import foto from "../../assets/Foto.jpeg"`). O Next gera versões otimizadas automaticamente.
- **Vídeos**: coloque em `public/retrospectiva/2026/` e informe o caminho (`/retrospectiva/2026/video.mp4`), junto com uma imagem de capa (`poster`).
- `alt` descreve a mídia para leitores de tela; `foco` ajusta o recorte (`"50% 30%"` = centro na horizontal, mais para o alto).
- Toda foto ou vídeo abre em tela cheia ao tocar. Nas miniaturas, o vídeo toca sem som; o som só toca em tela cheia, depois do toque.

Em desenvolvimento, um aviso no canto da tela (desktop largo) lista o que ainda está sem dado.

### Edições

- `/retrospectiva` → edição definida em `SLUG_EDICAO_ATUAL` (`src/data/retrospectiva/index.ts`).
- `/retrospectiva/{slug}` → qualquer edição registrada em `TODAS` no mesmo arquivo.
- `/retrospectiva/exemplo-completo` e `/retrospectiva/exemplo-parcial` → edições de teste (todos os campos / dados faltando). **Só existem em desenvolvimento** (em produção respondem 404).

Para um novo ano: copie `edicoes/2026.ts` para `edicoes/2027.ts`, registre em `TODAS` e atualize `SLUG_EDICAO_ATUAL`.

### Link compartilhado

Defina `NEXT_PUBLIC_SITE_URL` (ex.: `https://conectados.exemplo.com`) para que a imagem de prévia do link aponte para o domínio certo. Na Vercel, o domínio de produção é detectado automaticamente.

## Estrutura

```
src/data/retrospectiva/        dados por edição (types.ts documenta cada campo)
src/lib/retrospectiva/         regras: quais telas aparecem, ranking, plural, formatação
src/components/retrospectiva/  stories (Retrospectiva.tsx), telas (Telas.tsx), estilos
src/app/retrospectiva/         rotas e imagem de compartilhamento
src/proxy.ts                   404 real para edições inexistentes
e2e/                           testes de ponta a ponta
```
