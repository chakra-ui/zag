import { TagsInputModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"
import { delayFrames } from "../../_utils"

let I: TagsInputModel

test.describe("tags-input / controlled refused", () => {
  test.beforeEach(async ({ page }) => {
    I = new TagsInputModel({ page })
    await page.goto("/tags-input/controlled-refused")
  })

  test("refused text leaves the input as it was", async () => {
    await I.focusInput()
    await I.type("ab1")

    await I.seeInputValue("ab")
  })

  test("late frames: keys typed right after refused text are kept", async ({ page }) => {
    await delayFrames(page, 300)

    await I.focusInput()
    await I.type("ab1c")

    await I.seeInputValue("abc")
  })

  test("a refused edit in the middle keeps the caret there", async () => {
    await I.focusInput()
    await I.type("abc")
    await I.pressKey("ArrowLeft", 2)
    await I.type("1")
    await I.seeInputValue("abc")

    await I.type("X")

    await I.seeInputValue("aXbc")
  })
})
