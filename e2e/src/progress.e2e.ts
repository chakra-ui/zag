import { ProgressModel } from "@zag-js/testing/playwright"
import { expect, test } from "../_test"

let I: ProgressModel

test.describe("progress / linear", () => {
  test.beforeEach(async ({ page }) => {
    I = new ProgressModel({ page })
    await page.goto("/progress/basic")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("should name the bar from the label and expose the value", async ({ page }) => {
    await I.seeAccessibleName("Upload progress")
    await I.seeRange({ min: 0, max: 100 })
    await expect(page.getByRole("progressbar")).not.toHaveAttribute("aria-label")
    await expect(page.locator("[data-progress-value-text]")).not.toHaveAttribute("aria-live")
    await I.seeValue(0)
    await I.seeAccessibleValue("0%")
    await I.seeValueText("0%")
    await I.seeRangePercent(0)
  })

  test("should update when the value changes", async ({ ui }) => {
    await ui.clickButton("Increase")
    await ui.clickButton("Increase")
    await I.seeValue(40)
    await I.seeAccessibleValue("40%")
    await I.seeValueText("40%")
    await I.seeRangePercent(40)
    await I.seeState("loading")
  })

  test("should clamp to max and report complete", async ({ ui }) => {
    await ui.clickButton("Increase")
    await ui.clickButton("Increase")
    await ui.clickButton("Increase")
    await ui.clickButton("Increase")
    await ui.clickButton("Increase")
    await ui.clickButton("Increase")
    await I.seeValue(100)
    await I.seeAccessibleValue("100%")
    await I.seeValueText("100%")
    await I.seeState("complete")
  })

  test("should clamp to min", async ({ ui }) => {
    await ui.clickButton("Decrease")
    await I.seeValue(0)
    await I.seeAccessibleValue("0%")
    await I.seeValueText("0%")
  })

  test("should drop the value when indeterminate", async ({ ui }) => {
    await ui.clickButton("Increase")
    await ui.clickButton("Indeterminate")
    await I.seeIsIndeterminate()
    await I.seeState("indeterminate")
  })
})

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

test.describe("progress / circular", () => {
  test.beforeEach(async ({ page }) => {
    I = new ProgressModel({ page, label: "Syncing" })
    await page.goto("/progress/circular")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("should name the circle from the label", async () => {
    await I.seeAccessibleName("Syncing")
    await I.seeValue(40)
    await I.seeAccessibleValue("40%")
  })
})

test.describe("progress / indeterminate", () => {
  test.beforeEach(async ({ page }) => {
    I = new ProgressModel({ page, label: "Loading files" })
    await page.goto("/progress/indeterminate")
  })

  test("should leave out the value", async () => {
    await I.seeIsIndeterminate()
  })
})
