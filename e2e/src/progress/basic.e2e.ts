import { ProgressModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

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
