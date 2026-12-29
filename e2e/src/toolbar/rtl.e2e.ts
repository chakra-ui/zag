import { ToolbarModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ToolbarModel

test.describe("toolbar / rtl", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToolbarModel({ page })
    await page.goto("/toolbar/rtl")
  })

  test("[rtl] ArrowLeft moves forward and ArrowRight moves backward", async () => {
    await I.focusRoot()
    await I.seeItemIsFocused("Cut")

    await I.pressKey("ArrowLeft")
    await I.seeItemIsFocused("Copy")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Cut")
  })
})
