import { ProgressModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ProgressModel

test.describe("progress / custom range", () => {
  test.beforeEach(async ({ page }) => {
    I = new ProgressModel({ page, label: "Temperature" })
    await page.goto("/progress/custom-range")
  })

  test("should place the value within the range and format it", async () => {
    await I.seeRange({ min: -20, max: 40 })
    await I.seeValue(10)
    await I.seeAccessibleValue("10°C")
    await I.seeValueText("10°C")
    await I.seeRangePercent(50)
  })

  test("should clamp values outside the range", async ({ ui }) => {
    await ui.clickButton("Set -30")
    await I.seeValue(-20)
    await I.seeAccessibleValue("-20°C")
    await I.seeValueText("-20°C")
    await I.seeRangePercent(0)

    await ui.clickButton("Set 50")
    await I.seeValue(40)
    await I.seeAccessibleValue("40°C")
    await I.seeValueText("40°C")
    await I.seeRangePercent(100)
    await I.seeState("complete")
  })

  test("should accept aria-label when there is no visible label", async ({ page }) => {
    const sync = new ProgressModel({ page, label: "Syncing" })
    await sync.seeValue(60)
  })
})
