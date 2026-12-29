import { ToolbarModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ToolbarModel

test.describe("toolbar / orientation", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToolbarModel({ page })
    await page.goto("/toolbar/orientation")
  })

  test("[orientation] vertical toolbar uses ArrowUp/ArrowDown, ArrowLeft/Right are inert", async () => {
    await I.focusRoot()
    await I.seeItemIsFocused("Cut")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Cut")

    await I.pressKey("ArrowDown")
    await I.seeItemIsFocused("Copy")
  })
})
