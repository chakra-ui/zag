import { expect, test } from "../../_test"

test.describe("select / controlled refused", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/select/controlled-refused")
  })

  // Browser autofill picks from the native select
  test("a refused autofill keeps the native select on the kept value", async ({ page }) => {
    const nativeSelect = page.locator("select[name=plan]")

    await nativeSelect.selectOption("enterprise", { force: true })

    await expect(nativeSelect).toHaveValue("free")
    await expect(page.getByRole("combobox", { name: "Plan" })).toHaveText("Free")
  })

  test("an accepted autofill updates the trigger", async ({ page }) => {
    const nativeSelect = page.locator("select[name=plan]")

    await nativeSelect.selectOption("pro", { force: true })

    await expect(page.getByRole("combobox", { name: "Plan" })).toHaveText("Pro")
    await expect(nativeSelect).toHaveValue("pro")
  })
})
