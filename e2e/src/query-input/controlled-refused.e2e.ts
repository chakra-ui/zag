import { QueryInputModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"
import { delayFrames } from "../../_utils"

let I: QueryInputModel

test.describe("query-input / controlled refused", () => {
  test.beforeEach(async ({ page }) => {
    I = new QueryInputModel({ page })
    await page.goto("/query-input/controlled-refused")
  })

  test("a refused edit restores the text and its suggestions", async () => {
    await I.clickInput()
    await I.type("is:")
    await I.seeItems(["open", "closed", "merged", "draft"])

    await I.type("1")
    await I.seeInputValue("is:")
    await I.seeItems(["open", "closed", "merged", "draft"])
  })

  test("a refused edit keeps the caret in place", async ({ ui }) => {
    await I.clickInput()
    await I.type("author")
    await I.pressKey("ArrowLeft", 4)
    await ui.seeCaretAt(2)

    await I.type("1")
    await I.seeInputValue("author")
    await ui.afterNextPaint()
    await ui.seeCaretAt(2)
  })

  test("late frames: keys typed right after a refused edit are kept", async ({ page }) => {
    await delayFrames(page, 300)

    await I.clickInput()
    await I.type("ab1c")

    await I.seeInputValue("abc")
  })
})
