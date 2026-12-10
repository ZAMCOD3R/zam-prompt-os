import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("core demo journey, history, templates, settings, copy and exports", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page
    .getByLabel("Preview idea")
    .fill(
      "Write a learning roadmap for Python. Keep it to six weeks and verify weekly progress.",
    );
  await page.getByRole("button", { name: "Make it your own" }).click();
  const editor = page.locator("#prompt-input");
  await expect(editor).toHaveValue(/six weeks/);
  await page
    .getByRole("button", { name: "Generate prompt", exact: true })
    .click();
  await expect(page.getByLabel("Generated output")).toContainText("six weeks");
  await expect(page.getByText("DEMO OUTPUT · NOT AI")).toBeVisible();
  await page.getByRole("button", { name: "Copy output", exact: true }).click();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toContain("six weeks");
  for (const name of ["Export Markdown", "Export JSON"]) {
    const downloaded = page.waitForEvent("download");
    await page.getByRole("button", { name, exact: true }).click();
    expect((await downloaded).suggestedFilename()).toMatch(
      /zam-prompt\.(md|json)/,
    );
  }
  await page.getByRole("button", { name: "Optimize", exact: true }).click();
  await page.getByRole("button", { name: "Deep", exact: true }).click();
  await page
    .getByLabel("Target assistant", { exact: true })
    .selectOption("Codex");
  await page
    .getByRole("button", { name: "Optimize prompt", exact: true })
    .click();
  await expect(page.getByLabel("Generated output")).toContainText("tradeoffs");
  await page.getByRole("button", { name: "Audit", exact: true }).click();
  await page.getByRole("button", { name: "Audit prompt", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Eight-point checklist" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Improve this prompt" }).click();
  await expect(
    page.getByRole("button", { name: "Optimize", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: /^History/ }).click();
  await expect(page.locator(".history-list article")).toHaveCount(3);
  await page.reload();
  await expect(page.locator(".history-list article")).toHaveCount(3);
  await page.getByLabel("Filter history").selectOption("audit");
  await expect(page.locator(".history-list article")).toHaveCount(1);
  await page.getByLabel("Search history").fill("nonexistent");
  await expect(page.getByText("No matching prompts.")).toBeVisible();
  await page.getByLabel("Search history").fill("");
  await page.getByRole("button", { name: "Delete history result" }).click();
  await page.getByRole("link", { name: "Templates", exact: true }).click();
  await page.getByRole("button", { name: /Build a feature/ }).click();
  await expect(editor).toHaveValue(/CSV export/);
  await page.getByRole("link", { name: "Settings", exact: true }).click();
  await page
    .getByRole("combobox", { name: "Response depth", exact: true })
    .selectOption("quick");
  await page
    .getByRole("button", { name: "Switch to light theme" })
    .first()
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page
    .getByRole("button", { name: "Clear history", exact: true })
    .click();
  await page.getByRole("button", { name: "Keep history" }).click();
  await page
    .getByRole("button", { name: "Clear history", exact: true })
    .click();
  await page.getByRole("button", { name: "Delete all results" }).click();
  await expect(
    page.getByText("0 saved results in this browser.", { exact: false }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
test("input remains on API errors, duplicate clicks suppressed and cancellation works", async ({
  page,
}) => {
  await page.goto("/workspace");
  await page
    .locator("#prompt-input")
    .fill("Create a careful implementation plan with tests.");
  await page.route("**/api/prompt", (route) =>
    route.fulfill({
      status: 429,
      json: { error: "Provider rate limit. Try again later." },
    }),
  );
  await page
    .getByRole("button", { name: "Generate prompt", exact: true })
    .click();
  await expect(page.locator(".error-box[role=alert]")).toContainText(
    "Provider rate limit",
  );
  await expect(page.locator("#prompt-input")).toHaveValue(/careful/);
  await page.unroute("**/api/prompt");
  let requests = 0;
  await page.route("**/api/prompt", async (route) => {
    requests++;
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await route
      .fulfill({
        json: {
          text: "test",
          source: "demo",
          model: "test",
          metrics: [],
          modules: [],
        },
      })
      .catch(() => {});
  });
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(
    page.getByRole("button", { name: "Cancel", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Generate prompt", exact: true }),
  ).toBeVisible();
  expect(requests).toBe(1);
  await expect(page.locator("#prompt-input")).toHaveValue(/careful/);
});
test("desktop and mobile layout, keyboard navigation, basic accessibility and screenshots", async ({
  page,
}) => {
  for (const theme of ["dark", "light"]) {
    await page.addInitScript(
      (value) => localStorage.setItem("zam-theme", value),
      theme,
    );
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const route of ["/", "/workspace", "/docs"]) {
        await page.goto(route);
        await page.evaluate(() => document.fonts.ready);
        await expect
          .poll(() =>
            page.evaluate(
              () => document.documentElement.scrollWidth <= window.innerWidth,
            ),
          )
          .toBe(true);
        if (route === "/workspace")
          await expect(
            page.getByText("Try the full workflow", { exact: false }),
          ).toBeVisible();
        const a11y = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa"])
          .analyze();
        expect(
          a11y.violations.map(
            (v) => `${v.id}: ${v.nodes.map((n) => n.target).join(",")}`,
          ),
        ).toEqual([]);
        if (route !== "/docs")
          await page.screenshot({
            path: `docs/screenshots/${route === "/" ? "landing" : "workspace"}-${width}${theme === "light" ? "-light" : ""}.png`,
            fullPage: true,
            animations: "disabled",
          });
      }
    }
  }
  await page.goto("/workspace");
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  await page.getByRole("link", { name: "Overview", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Your creative overview" }),
  ).toBeVisible();
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe(
    "BODY",
  );
});
