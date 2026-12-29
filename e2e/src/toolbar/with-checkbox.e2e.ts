import { ToolbarModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ToolbarModel

test.describe("toolbar / with checkbox", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToolbarModel({ page })
    await page.goto("/toolbar/with-checkbox")
  })

  test("[with-checkbox] the checkbox toggles and the arrow keys move past it", async ({ page }) => {
    const checkbox = page.getByRole("checkbox", { name: "Track changes" })

    await I.focusItem("Copy")
    await I.pressKey("ArrowRight")
    await expect(checkbox).toBeFocused()

    await I.pressKey(" ")
    await expect(checkbox).toBeChecked()

    await I.pressKey("Home")
    await I.seeItemIsFocused("Cut")
  })
})
