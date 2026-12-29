import { chromium, type FullConfig } from "@playwright/test"

/** Loads the example once, so a dev server's slow first load doesn't use up the first tests' time */
export default async function warmup(config: FullConfig) {
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    await page.goto(config.projects[0].use.baseURL!, { timeout: 90_000 })
    await page.locator("html[data-ready]").waitFor({ state: "attached", timeout: 90_000 })
  } finally {
    await browser.close()
  }
}
