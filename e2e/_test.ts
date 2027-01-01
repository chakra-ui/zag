import { expect, test as base, type Page } from "@playwright/test"
import { configure } from "@zag-js/testing/playwright"
import { Ui } from "./_ui"
import { controls } from "./_utils"

// Same exceptions as `a11y()`: examples use placeholder text and unthemed colors
configure({ accessibility: { disableRules: ["color-contrast", "label-content-name-mismatch"] } })

export { expect, type Page } from "@playwright/test"

const consoleMessages = new WeakMap<Page, string[]>()

interface Fixtures {
  /** The example's controls panel */
  controls: ReturnType<typeof controls>
  /** Page-level helpers: text, buttons outside components, the console, the caret */
  ui: Ui
}

export const test = base.extend<Fixtures>({
  page: async ({ page }, use) => {
    // Web fonts don't affect behavior, and a slow font host blocks the page from loading
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort())

    // Captured from the start, for the `ui` fixture's console checks
    const messages: string[] = []
    consoleMessages.set(page, messages)
    page.on("console", (message) => messages.push(message.text()))
    page.on("pageerror", (error) => messages.push(error.message))

    // `page.goto` resolves on load, before the example has hydrated; wait for the app's ready marker
    const goto = page.goto.bind(page)
    page.goto = async (url, options) => {
      const response = await goto(url, options)
      const status = response?.status() ?? 200
      if (status >= 500) throw new Error(`${url} returned ${status}: the example server failed, likely a compile error`)
      await expect(page.locator("html[data-ready]"), "the example never became ready").toBeAttached()
      // Nuxt's devtools button covers the bottom center of the page, where it takes presses meant for the example
      await page.addStyleTag({ content: "nuxt-devtools-frame { display: none !important }" })
      return response
    }
    await use(page)
  },
  ui: async ({ page }, use) => {
    await use(new Ui(page, consoleMessages.get(page) ?? []))
  },
  controls: async ({ page }, use) => {
    await use(controls(page))
  },
})
