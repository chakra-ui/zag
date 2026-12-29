import { MeterModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

let I: MeterModel

const clickSet = (page: Page, label: string) => page.getByRole("button", { name: `Set ${label}`, exact: true }).click()

test.describe("meter / custom range", () => {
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
