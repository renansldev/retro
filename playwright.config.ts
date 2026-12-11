import { defineConfig, devices } from "@playwright/test";

/**
 * Testes de ponta a ponta da retrospectiva.
 * Usa o servidor de desenvolvimento porque a edição de teste com dados parciais
 * só existe fora de produção.
 * Para usar um navegador já instalado: PW_CHANNEL=chrome (ou msedge) npm run test:e2e
 */
const channel = process.env.PW_CHANNEL || undefined;
/** Se já houver um `next dev` rodando (o Next só permite um por pasta), use PW_PORT=3000. */
const porta = process.env.PW_PORT || "3100";

export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  fullyParallel: true,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${porta}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "celular", use: { ...devices["Pixel 7"], channel } },
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, channel } },
  ],
  webServer: {
    command: `npx next dev -p ${porta}`,
    url: `http://localhost:${porta}/retrospectiva`,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
