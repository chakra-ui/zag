import { TagsInputModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: TagsInputModel

test.describe("tags-input [highlight frame]", () => {
  test.beforeEach(async ({ page }) => {
    I = new TagsInputModel({ page })
    await page.clock.install()
    await page.goto("/tags-input/basic")
    const now = await page.evaluate(() => Date.now())
    await page.clock.pauseAt(now + 60_000)
  })

  test("Escape right after deleting the first tag should not highlight the next tag", async ({ page }) => {
    await I.focusInput()
    await I.pressKey("ArrowLeft", 2)
    await I.seeItemIsHighlighted("React")

    await page.keyboard.press("Backspace")
    await page.keyboard.press("Escape")
    await page.clock.runFor(32)
    await I.dontSeeHighlightedItem()

    await page.keyboard.press("Delete")
    await I.seeItem("Vue")
  })
})
