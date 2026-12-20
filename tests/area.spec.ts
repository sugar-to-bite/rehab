import { expect, test } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";

test("le pagine riservate non sono accessibili senza sessione", async ({ page }) => {
  for (const path of ["/", "/area", "/area/00000000-0000-4000-8000-000000000001"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/area\/accesso$/);
    await expect(page.getByRole("heading", { name: "I tuoi studi" })).toHaveCount(0);
  }
  await expect(page.locator('a[href*="/demo"]')).toHaveCount(0);
  await expect(page.locator("body")).not.toContainText(/demo/i);
});

test("il vecchio indirizzo della demo non è disponibile", async ({ request }) => {
  for (const path of ["/demo", "/demo/menisco", "/demo/menisco/?old=1"]) {
    expect((await request.get(path)).status()).toBe(404);
  }
});

if (existsSync(".local-accounts.json")) {
  const accounts = JSON.parse(readFileSync(".local-accounts.json","utf8"));
  for (const role of ["therapist", "patient"]) {
    test("accesso e isolamento dello studio · " + role, async ({page}) => {
      const therapist = role === "therapist";
      await page.goto("/area/accesso");
      await page.getByLabel("Email").fill(accounts[role].email);
      await page.getByLabel("Password").fill(accounts[role].password);
      await page.getByRole("button",{name:"Accedi"}).click();
      await expect(page.getByRole("heading",{name:"I tuoi studi"})).toBeVisible();
      await expect(page.locator('a[href*="/demo"]')).toHaveCount(0);
      expect((await page.request.get("/demo/menisco")).status()).toBe(404);
      await expect(page.getByText(/Studio Bosco/)).toHaveCount(therapist ? 1 : 0);
      const studio = page.getByRole("link", { name: /Studio Aurora/ });
      await studio.evaluate(link => {
        const label = link.textContent;
        const observer = new MutationObserver(() => {
          if (link.textContent !== label || link.querySelector('[role="status"], .working')) {
            document.documentElement.dataset.linkChanged = "true";
          }
        });
        observer.observe(link, { childList: true, subtree: true, characterData: true });
      });
      await studio.click();
      await expect(page.getByRole("heading", { name: "Studio Aurora" })).toBeVisible();
      await expect(page.locator("html")).not.toHaveAttribute("data-link-changed", "true");
      await page.reload();
      await expect(page.getByText(therapist ? "Pazienti assegnati · 1" : "Fisioterapisti associati · 1")).toBeVisible();
      await page.goto("/area/" + accounts.second);
      if (therapist) await expect(page.getByText("Pazienti assegnati · 0")).toBeVisible();
      else {
        await expect(page.getByText(/404/)).toBeVisible();
        await expect(page.getByText(/Studio Bosco/)).toHaveCount(0);
      }
      await page.goto("/area");
      await page.getByRole("button",{name:"Esci"}).click();
      await expect(page).toHaveURL(/\/area\/accesso$/);
      await page.goto("/area");
      await expect(page).toHaveURL(/\/area\/accesso$/);
    });
  }
}
