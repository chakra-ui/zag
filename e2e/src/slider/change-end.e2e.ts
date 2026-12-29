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

test.describe("slider / change end", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/change-end")
  })

  test("[pointer] a drag commits when the pointer lifts", async ({ page }) => {
    await I.pressPointerAt({ percent: 50 })
    await I.movePointerTo({ percent: 70 })
    await expect(output(page, "onValueChange")).toHaveText("70")
    await expect(output(page, "onValueChangeEnd")).toHaveText("50")

    await I.releasePointer()
    await expect(output(page, "onValueChangeEnd")).toHaveText("70")
  })

  test("[pointer] a track press commits", async ({ page }) => {
    await I.clickControl({ percent: 25 })
    await expect(output(page, "onValueChangeEnd")).toHaveText("25")
  })

  test("[keyboard] a key press commits", async ({ page }) => {
    await I.focusThumb()
    await I.pressKey("ArrowRight")
    await expect(output(page, "onValueChangeEnd")).toHaveText("51")
  })
})
