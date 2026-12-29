import { ToolbarModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ToolbarModel

test.describe("toolbar / rich text editor", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToolbarModel({ page })
    await page.goto("/toolbar/rich-text-editor")
  })

  test("[toggle-group] arrow keys cross from one toggle group to the next", async () => {
    await I.focusItem("Underline")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Align left")
    await I.pressKey("ArrowLeft")
    await I.seeItemIsFocused("Underline")
  })
})
