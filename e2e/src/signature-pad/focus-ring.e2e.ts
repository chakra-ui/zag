import { expect, test, type Page } from "../../_test"

const control = (page: Page) => page.getByRole("application", { name: "signature pad" })

test.describe("signature pad / focus ring", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/signature-pad/basic")
  })

  test("clicking the label focuses the control without a focus ring", async ({ page }) => {
    await page.locator("[data-signature-pad-label]").click()
    await expect(control(page)).toBeFocused()
    await expect(page.locator("[data-signature-pad-control]:focus-visible")).toHaveCount(0)
  })
})
