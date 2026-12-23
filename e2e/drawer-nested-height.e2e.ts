import { expect, test } from "./_test"

const content = (name: string) => `[data-testid=${name}-content]`

test.describe("drawer [nested-height]", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/drawer/nested-height")
    await page.click("[data-testid=first-open]")
    await page.click("[data-testid=second-open]")
    await page.click("[data-testid=third-open]")
    await expect(page.locator(content("first"))).toHaveCSS("height", "450px")
    await expect(page.locator(content("second"))).toHaveCSS("height", "450px")
  })

  test("should not expose a frontmost height that is still animating", async ({ page }) => {
    // record every frontmost height the first drawer is given
    await page.locator(content("first")).evaluate((el: HTMLElement) => {
      const win = window as any
      const read = () => el.style.getPropertyValue("--drawer-frontmost-height")
      win.__heights = [read()]
      const observer = new MutationObserver(() => {
        const value = read()
        if (win.__heights.at(-1) !== value) win.__heights.push(value)
      })
      observer.observe(el, { attributes: true, attributeFilter: ["style"] })
    })

    await page.click("[data-testid=third-close]")

    await expect(page.locator(content("second"))).toHaveCSS("height", "250px")
    await expect(page.locator(content("first"))).toHaveCSS("height", "250px")

    const heights = await page.evaluate(() => (window as any).__heights)
    expect(heights).toEqual(["450px", "250px"])
  })
})
