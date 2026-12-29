import { SliderModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

// The example's readout with this label
function output(page: Page, label: string) {
  return page
    .locator(".output")
    .filter({ has: page.getByText(label, { exact: true }) })
    .locator("pre")
}

let I: SliderModel

test.describe("slider / form", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/form")
  })

  test("submits the value under its name", async ({ page, ui }) => {
    await I.clickControl({ percent: 70 })
    await ui.clickButton("Submit")
    await expect(output(page, "Submitted")).toContainText(`"budget":"70"`)
  })

  test("reset restores the default value", async ({ ui }) => {
    await I.clickControl({ percent: 70 })
    await I.seeThumbValue({ index: 0, value: 70 })
    await ui.clickButton("Reset")
    await I.seeThumbValue({ index: 0, value: 20 })
  })
})
