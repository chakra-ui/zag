import { MeterModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"

let I: MeterModel

const clickSet = (page: Page, label: string) => page.getByRole("button", { name: `Set ${label}`, exact: true }).click()

test.describe("meter", () => {
  test.describe("storage / low is better", () => {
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

  test.describe("battery / high is better", () => {
    test.beforeEach(async ({ page }) => {
      I = new MeterModel({ page })
      await page.goto("/meter/battery")
    })

    test("should treat a high value as optimal", async ({ page }) => {
      await clickSet(page, "90%")
      await I.seeValue(90)
      await I.seeValueState("optimal")

      await clickSet(page, "50%")
      await I.seeValue(50)
      await I.seeValueState("suboptimal")

      await clickSet(page, "10%")
      await I.seeValue(10)
      await I.seeValueState("least-optimal")
    })
  })

  test.describe("custom range", () => {
    test.beforeEach(async ({ page }) => {
      I = new MeterModel({ page, label: "Temperature" })
      await page.goto("/meter/custom-range")
    })

    test("should place the value within the range and format it", async () => {
      await I.seeRange({ min: -20, max: 40 })
      await I.seeValue(10)
      await I.seeAccessibleValue("10°C")
      await I.seeValueText("10°C · 50%")
      await I.seeIndicatorPercent(50)
    })

    test("should clamp values outside the range", async ({ page }) => {
      await clickSet(page, "-30")
      await I.seeValue(-20)
      await I.seeIndicatorPercent(0)
      await I.seeValueState("suboptimal")

      await clickSet(page, "18")
      await I.seeValue(18)
      await I.seeValueState("optimal")

      await clickSet(page, "50")
      await I.seeValue(40)
      await I.seeIndicatorPercent(100)
    })

    test("should accept aria-label when there is no visible label", async ({ page }) => {
      const disk = new MeterModel({ page, label: "Disk usage" })
      await disk.seeValue(30)
    })
  })
})
