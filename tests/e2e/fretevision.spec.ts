import { test, expect } from "@playwright/test";

test.skip(!process.env.RUN_E2E, "Defina RUN_E2E=1 com API, web e banco ativos para executar o fluxo completo.");

test("login, dashboard e nova auditoria", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("admin@fretevision.com");
  await page.getByLabel("Senha").fill("Admin@123456");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByText("Visao geral")).toBeVisible();
  await page.getByRole("link", { name: "Nova Auditoria" }).click();
  await expect(page.getByText("Sistema A")).toBeVisible();
});
