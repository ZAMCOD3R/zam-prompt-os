import { test, expect } from "@playwright/test";
test("provider controls select configured models without sending inference", async ({page}) => {
 await page.route("**/api/config", r => r.fulfill({json:{source:"ai",ready:true,models:["auto","gemini:example-g","openai:example-o"]}}));
 await page.goto("/workspace");
 await page.getByLabel("Provider",{exact:true}).selectOption("openai");
 await expect(page.getByLabel("Execution model",{exact:true})).toHaveValue("openai:example-o");
 await page.getByLabel("Provider",{exact:true}).selectOption("auto");
 await expect(page.getByLabel("Execution model",{exact:true})).toHaveValue("auto");
 await page.setViewportSize({width:768,height:1024});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
