import { MeterModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: MeterModel

const clickSet = (page: Page, label: string) => page.getByRole("button", { name: `Set ${label}`, exact: true }).click()

test.describe("meter / storage", () => {
  test.beforeEach(async ({ page }) => {
    I = new MeterModel({ page })
    await page.goto("/meter/basic")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("should expose meter ARIA on the root", async ({ page }) => {
    await expect(page.getByRole("meter", { name: "Storage used" })).toBeVisible()
    await I.seeRange({ min: 0, max: 100 })
    await I.seeValue(70)
    await I.seeValueState("suboptimal")
  })

  test("should update the HTML meter region when the value changes", async ({ page }) => {
    await clickSet(page, "10%")
    await I.seeValue(10)
    await I.seeValueState("optimal")

    await clickSet(page, "70%")
    await I.seeValue(70)
    await I.seeValueState("suboptimal")

    await clickSet(page, "95%")
    await I.seeValue(95)
    await I.seeValueState("least-optimal")
  })
})
