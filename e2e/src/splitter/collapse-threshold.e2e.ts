import { SplitterModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: SplitterModel

test.describe("splitter / collapse threshold", () => {
  test.beforeEach(async ({ page }) => {
    I = new SplitterModel({ page })
    await page.goto("/splitter/collapsible")
    await I.focusResizeTrigger("a:b")
    await I.pressKey("Enter")
    await I.seeResizeTriggerValue({ id: "a:b", value: 5 })
  })

  test("a short drag leaves a collapsed panel shut", async () => {
    // collapsed at 5 with a min of 10, so it opens past 2.5
    const total = (await I.grabPanelWidths()).reduce((sum, width) => sum + width, 0)
    await I.dragResizeTrigger("a:b", { x: Math.round((total * 2) / 100) })
    await I.seeResizeTriggerValue({ id: "a:b", value: 5 })
  })

  test("a drag past half the gap opens it to its min", async () => {
    const total = (await I.grabPanelWidths()).reduce((sum, width) => sum + width, 0)
    await I.dragResizeTrigger("a:b", { x: Math.round((total * 3) / 100) })
    await I.seeResizeTriggerValue({ id: "a:b", value: 10 })
  })
})
