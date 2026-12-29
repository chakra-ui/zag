import { TagsInputModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: TagsInputModel

test.describe("tags-input / editable [highlight frame]", () => {
  test.beforeEach(async ({ page }) => {
    I = new TagsInputModel({ page })
    await page.clock.install()
    await page.goto("/tags-input/editable")
    const now = await page.evaluate(() => Date.now())
    await page.clock.pauseAt(now + 60_000)
  })

  test("leaving right after editing a tag should not refocus the input", async ({ page }) => {
    await I.doubleClickItem("React")
    await page.clock.runFor(32)
    await I.seeItemInputIsFocused("React")
    await page.keyboard.press("End")
    await I.type("JS")
    await page.keyboard.press("Enter")
    await page.keyboard.press("Shift+Tab")

    await page.clock.runFor(32)
    await I.seeItem("ReactJS")
    await I.dontSeeInputIsFocused()
  })
})
