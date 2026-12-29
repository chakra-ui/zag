import { SplitterModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"
import { seeSizes } from "./_utils"

let I: SplitterModel

test.describe("splitter / keyboard", () => {
  test.beforeEach(({ page }) => {
    I = new SplitterModel({ page })
  })

  test("Home and End move the handle to its limits", async ({ page }) => {
    await page.goto("/splitter/events")
    await I.focusResizeTrigger("a:b")
    await I.pressKey("End")
    await I.seeResizeTriggerValue({ id: "a:b", value: 40 })
    await I.pressKey("Home")
    await I.seeResizeTriggerValue({ id: "a:b", value: 5 })
  })

  test("double-click resets the panel before the handle", async ({ page }) => {
    await page.goto("/splitter/basic")
    await I.focusResizeTrigger("a:b")
    await I.pressKey("ArrowRight", 2)
    await seeSizes(page, [35, 31, 33])
    await I.doubleClickResizeTrigger("a:b")
    await seeSizes(page, [33, 33, 33])
  })
})
