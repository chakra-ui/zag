import { SplitterModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"
import { seeSizes } from "./_utils"

let I: SplitterModel

test.describe("splitter / controlled", () => {
  test.beforeEach(async ({ page }) => {
    I = new SplitterModel({ page })
    await page.goto("/splitter/controlled")
  })

  test("follows sizes set by the parent", async ({ ui }) => {
    await ui.clickButton("Left wide")
    await I.seeResizeTriggerValue({ id: "left:center", value: 50 })
    await ui.clickButton("Center wide")
    await I.seeResizeTriggerValue({ id: "left:center", value: 15 })
  })

  test("reports drags back to the parent", async ({ page }) => {
    await I.focusResizeTrigger("left:center")
    await I.pressKey("ArrowRight", 2)
    await seeSizes(page, [27, 48, 25])
  })
})
