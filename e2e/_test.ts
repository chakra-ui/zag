import { expect, test as base } from "@playwright/test"

export { expect, type Page } from "@playwright/test"

// `page.goto` resolves on load, before the example has hydrated; wait for the app's ready marker
export const test = base.extend({
  page: async ({ page }, use) => {
    // Web fonts don't affect behavior, and a slow font host blocks the page from loading
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort())

    const goto = page.goto.bind(page)
    page.goto = async (url, options) => {
      const response = await goto(url, options)
      const status = response?.status() ?? 200
      if (status >= 500) throw new Error(`${url} returned ${status}: the example server failed, likely a compile error`)
      await expect(page.locator("html[data-ready]"), "the example never became ready").toBeAttached()
      return response
    }
    await use(page)
  },
})
