import { ToolbarModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ToolbarModel

test.describe("toolbar / disabled items", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToolbarModel({ page })
    await page.goto("/toolbar/disabled-items")
  })

  test("[disabled] fully disabled item is skipped by arrow keys", async () => {
    await I.focusRoot()
    await I.seeItemIsFocused("Cut")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Paste")
  })

  test("[disabled] disabled-but-focusable item is reachable but does not activate", async ({ page }) => {
    await I.focusRoot()
    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Paste")

    await page.keyboard.press("Enter")
    await expect(page.getByText("Activated:")).toHaveText("Activated: (none)")
  })
})
