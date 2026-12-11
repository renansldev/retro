import { expect, test, type Page } from "@playwright/test";

const avancar = (page: Page) => page.getByRole("button", { name: "Avançar", exact: true });
const voltar = (page: Page) => page.getByRole("button", { name: "Voltar", exact: true });
const tela = (page: Page) => page.getByRole("main");
const progresso = (page: Page) => page.getByRole("progressbar", { name: "Progresso da retrospectiva" });

async function irAte(page: Page, numero: number) {
  const atual = Number(await progresso(page).getAttribute("aria-valuenow"));
  for (let i = atual; i < numero; i++) {
    await avancar(page).click();
    await expect(progresso(page)).toHaveAttribute("aria-valuenow", String(i + 1));
  }
}

test("percorre o roteiro completo, volta e reinicia", async ({ page }) => {
  await page.goto("/retrospectiva");
  await expect(page.getByRole("heading", { name: "Essa é a sua retrospectiva do Conectados." })).toBeVisible();
  await expect(tela(page)).toContainText("2026");
  await expect(page.getByText("Dados de exemplo")).toHaveCount(0);
  await expect(progresso(page)).toHaveAttribute("aria-valuemax", "9");
  await expect(voltar(page)).toHaveAttribute("aria-disabled", "true");

  await page.getByRole("button", { name: "Rever o ano" }).click();
  await expect(tela(page)).toContainText("Quanta coisa a gente viveu junto.");
  await expect(tela(page)).toContainText("36Conectados");
  await expect(tela(page)).toContainText("11células");
  await expect(tela(page)).toContainText("2Noites sem Fim");
  await expect(tela(page)).toContainText("3Game Nights");
  await expect(tela(page)).toBeFocused();

  await avancar(page).click();
  await expect(tela(page)).toContainText("Muitoschurrascos");
  await expect(tela(page)).toContainText("2acampamentos");
  await expect(tela(page)).toContainText("7conexões");
  await expect(tela(page)).toContainText("Novo Mundo, Recanto Alvorada, Planalto e Nações");

  await avancar(page).click();
  await expect(tela(page)).toContainText("Vocês viajaram bastante");
  await expect(tela(page)).toContainText("Percorremos");
  await expect(tela(page)).toContainText("448");

  await avancar(page).click();
  await expect(tela(page)).toContainText("Estivemos em 2 cidades");
  await expect(tela(page).getByRole("listitem")).toHaveText([/São Carlos/, /Itirapina\s*2 viagens/]);

  await avancar(page).click();
  await expect(tela(page)).toContainText("As músicas que marcaram nosso ano");
  await expect(tela(page)).toContainText("Foram");
  await expect(tela(page)).toContainText("147");
  await expect(tela(page)).toContainText("louvores ministrados ao longo do ano");
  await expect(tela(page)).toContainText("contando as repetições");

  await avancar(page).click();
  await expect(tela(page).getByRole("heading")).toHaveText("As músicas que marcaram nosso ano");
  const faixas = tela(page).getByRole("listitem");
  await expect(faixas).toHaveText([
    /1º lugar: Canção de Simeão\s*Drops/,
    /2º lugar: Não Há Amor Igual\s*Morada/,
    /3º lugar: Hebreus 1\s*Os Bravos/,
    /4º lugar: Tua Presença Vale Mais\s*Os Bravos/,
    /5º lugar: Cristo\s*Alessandro Vilas Boas/,
  ]);
  await expect(tela(page)).not.toContainText("vezes");
  await expect(page.getByRole("link", { name: /Ouvir a playlist/ })).toHaveCount(0);

  // Voltar funciona no meio do fluxo.
  await voltar(page).click();
  await expect(progresso(page)).toHaveAttribute("aria-valuenow", "6");
  await avancar(page).click();

  await avancar(page).click();
  await expect(tela(page)).toContainText("Obrigado por viver esse ano com a gente.");

  await avancar(page).click();
  const card = page.getByRole("article", { name: "Resumo da retrospectiva Conectados 2026" });
  await expect(card).toContainText("2026");
  for (const t of ["36Conectados", "11células", "2Noites sem Fim", "3Game Nights", "Muitoschurrascos", "2acampamentos", "7conexões"])
    await expect(card).toContainText(t);
  await expect(card).toContainText("448 km");
  await expect(card).toContainText("2 cidades");
  await expect(card).toContainText("São Carlos · Itirapina");
  await expect(card).toContainText("Canção de SimeãoDrops");
  await expect(avancar(page)).toHaveAttribute("aria-disabled", "true");

  // Avançar na última tela não sai dela.
  await avancar(page).click({ force: true });
  await expect(progresso(page)).toHaveAttribute("aria-valuenow", "9");

  await page.getByRole("button", { name: "Ver de novo" }).click();
  await expect(progresso(page)).toHaveAttribute("aria-valuenow", "1");
  await expect(page.getByRole("button", { name: "Rever o ano" })).toBeVisible();
});

test("edição de exemplo completa: fotos, ranking por execuções e playlist", async ({ page }) => {
  await page.goto("/retrospectiva/exemplo-completo");
  await expect(page.getByText("Dados de exemplo")).toBeVisible();
  await expect(tela(page).getByRole("img")).toHaveCount(3);
  await irAte(page, 7);
  await expect(tela(page).getByRole("heading")).toHaveText("A trilha sonora do nosso ano");
  await expect(tela(page).getByRole("listitem").first()).toContainText("tocada 31 vezes");
  await expect(page.getByRole("link", { name: /Ouvir a playlist/ })).toHaveAttribute("target", "_blank");
});

test("foto e vídeo abrem em tela cheia; setas não trocam de tela com a mídia aberta", async ({ page }) => {
  await page.goto("/retrospectiva");
  await expect(page.locator("html")).toHaveAttribute("data-retrospectiva", "pronta");
  await avancar(page).click();
  const botaoVideo = page.getByRole("button", { name: /Assistir ao vídeo: Vídeo da Game Night/ });
  await botaoVideo.click();
  const dialogo = page.getByRole("dialog", { name: /Game Night/ });
  await expect(dialogo).toBeVisible();
  await expect(dialogo.locator("video")).toHaveAttribute("controls", "");
  await page.keyboard.press("ArrowRight");
  await expect(progresso(page)).toHaveAttribute("aria-valuenow", "2");
  await page.keyboard.press("Escape");
  await expect(dialogo).toBeHidden();
  await expect(botaoVideo).toBeFocused();

  await page.getByRole("button", { name: /Ampliar foto: A galera sentada no chão/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Fechar" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("com movimento reduzido, o vídeo da miniatura fica parado", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/retrospectiva");
  await avancar(page).click();
  const video = tela(page).locator("video");
  await page.waitForTimeout(800);
  expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
});

test("setas do teclado navegam", async ({ page, isMobile }) => {
  test.skip(isMobile, "teclado é verificado no desktop");
  await page.goto("/retrospectiva");
  await expect(page.locator("html")).toHaveAttribute("data-retrospectiva", "pronta");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(progresso(page)).toHaveAttribute("aria-valuenow", "3");
  await page.keyboard.press("ArrowLeft");
  await expect(progresso(page)).toHaveAttribute("aria-valuenow", "2");
});

test("compartilha pelo menu nativo quando existe", async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __share: unknown[] };
    w.__share = [];
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: async (dados: unknown) => void w.__share.push(dados),
    });
    Object.defineProperty(navigator, "canShare", { configurable: true, value: () => true });
  });
  await page.goto("/retrospectiva");
  await irAte(page, 9);
  await page.getByRole("button", { name: "Compartilhar retrospectiva" }).click();
  const chamadas = await page.evaluate(() => (window as unknown as { __share: { url: string; title: string }[] }).__share);
  expect(chamadas).toHaveLength(1);
  expect(chamadas[0].url).toMatch(/\/retrospectiva$/);
  expect(chamadas[0].title).toBe("Retrospectiva Conectados 2026");
  await expect(page.getByRole("button", { name: "Copiar link" })).toBeHidden();
});

test("sem compartilhamento nativo, oferece copiar o link", async ({ page, context, browserName }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { configurable: true, value: undefined });
  });
  if (browserName === "chromium") await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/retrospectiva");
  await irAte(page, 9);
  await page.getByRole("button", { name: "Compartilhar retrospectiva" }).click();
  await expect(page.getByLabel("Link da retrospectiva")).toHaveValue(/\/retrospectiva$/);
  await page.getByRole("button", { name: "Copiar link" }).click();
  await expect(page.getByRole("status")).toContainText("Link copiado");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/\/retrospectiva$/);
});

test("com movimento reduzido, mostra tudo sem animação", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/retrospectiva");
  await avancar(page).click();
  // O número aparece no valor final na hora (sem contagem).
  const numeroVisivel = tela(page).locator("[aria-hidden='true']", { hasText: /^36$/ });
  await expect(numeroVisivel).toBeVisible({ timeout: 300 });
  const animacoes = await page.evaluate(() =>
    [...document.querySelectorAll("main *")].filter((el) => getComputedStyle(el).animationName !== "none").length,
  );
  expect(animacoes).toBe(0);
});

test("edição com dados parciais omite o que falta e preserva zeros", async ({ page }) => {
  await page.goto("/retrospectiva/exemplo-parcial");
  await expect(progresso(page)).toHaveAttribute("aria-valuemax", "8");
  await expect(tela(page)).toContainText("2025");

  await avancar(page).click();
  await expect(tela(page)).toContainText("0Noites sem Fim");
  await expect(tela(page)).not.toContainText("células");
  await expect(tela(page)).not.toContainText("Conectados");

  await avancar(page).click();
  await expect(tela(page)).toContainText("Várioschurrascos");
  await expect(tela(page)).toContainText("1acampamento");

  await avancar(page).click();
  await expect(tela(page)).toContainText("Vocês viajaram bastante");
  await expect(tela(page)).toContainText("Estivemos em 1 cidade");
  await expect(tela(page)).not.toContainText("Percorremos");

  await avancar(page).click();
  await expect(tela(page)).toContainText("Foi");
  await expect(tela(page)).toContainText("louvor ministrado ao longo do ano");

  await avancar(page).click();
  await expect(tela(page).getByRole("heading")).toHaveText("As músicas que marcaram nosso ano");
  await expect(tela(page).getByRole("listitem")).toHaveCount(3);
  await expect(page.getByRole("link", { name: /Ouvir a playlist/ })).toHaveCount(0);

  await irAte(page, 8);
  const card = page.getByRole("article");
  await expect(card).toContainText("1 cidade");
  await expect(card).not.toContainText("km");
});

for (const rota of ["/retrospectiva", "/retrospectiva/exemplo-completo"]) {
  test(`cabe na tela (${rota}): sem rolagem lateral e com rolagem interna quando precisa`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto(rota);
    const total = Number(await progresso(page).getAttribute("aria-valuemax"));
    for (let i = 1; i <= total; i++) {
      if (i > 1) await avancar(page).click();
      const medidas = await page.evaluate(() => ({
        larguraDoc: document.documentElement.scrollWidth,
        larguraJanela: window.innerWidth,
        alturaDoc: document.documentElement.scrollHeight,
        alturaJanela: window.innerHeight,
      }));
      expect(medidas.larguraDoc, `tela ${i}`).toBeLessThanOrEqual(medidas.larguraJanela);
      expect(medidas.alturaDoc, `tela ${i}`).toBeLessThanOrEqual(medidas.alturaJanela);
      await expect(avancar(page)).toBeInViewport();
    }
    // Última tela: o botão final é alcançável pela rolagem interna.
    const verDeNovo = page.getByRole("button", { name: "Ver de novo" });
    await verDeNovo.scrollIntoViewIfNeeded();
    await expect(verDeNovo).toBeInViewport();
  });
}

test("rota de edição inexistente responde 404", async ({ page }) => {
  const resp = await page.goto("/retrospectiva/1999");
  expect(resp?.status()).toBe(404);
});
