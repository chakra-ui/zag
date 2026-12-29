import { SplitterModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: SplitterModel

test.describe("splitter / collapsible", () => {
  test.beforeEach(async ({ page }) => {
    I = new SplitterModel({ page })
    await page.goto("/splitter/collapsible")
    await I.focusResizeTrigger("a:b")
  })

  test("Enter collapses from the current size", async () => {
    await I.pressKey("ArrowLeft", 3)
    await I.seeResizeTriggerValue("a:b", 12)
    await I.pressKey("Enter")
    await I.seeResizeTriggerValue("a:b", 5)
  })

  test("Enter expands back to the size before the collapse", async () => {
    await I.pressKey("ArrowRight", 3)
    await I.seeResizeTriggerValue("a:b", 18)
    await I.pressKey("Enter")
    await I.seeResizeTriggerValue("a:b", 5)
    await I.pressKey("Enter")
    await I.seeResizeTriggerValue("a:b", 18)
  })

  test("expands back to the size before a drag collapsed it", async () => {
    await I.dragResizeTrigger("a:b", { x: -300 })
    await I.seeResizeTriggerValue("a:b", 5)
    await I.focusResizeTrigger("a:b")
    await I.pressKey("Enter")
    await I.seeResizeTriggerValue("a:b", 15)
  })

  test("the value never drops below aria-valuemin when collapsed", async () => {
    await I.pressKey("Enter")
    await I.seeResizeTriggerValue("a:b", 5)
    await I.seeResizeTriggerMinValue("a:b", 5)
  })
})
