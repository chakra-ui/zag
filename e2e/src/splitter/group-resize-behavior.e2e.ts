import { SplitterModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: SplitterModel

test.describe("splitter / group resize behavior", () => {
  test.beforeEach(async ({ page }) => {
    I = new SplitterModel({ page })
    await page.goto("/splitter/group-resize-behavior")
  })

  test("a preserve-pixel-size panel keeps its width when the window resizes", async ({ ui }) => {
    const width = await I.grabPanelWidth("left")
    await ui.resizeWindow({ width: 900, height: 720 })
    await I.seePanelWidth({ id: "left", width, tolerance: 2 })
    await ui.resizeWindow({ width: 1280, height: 720 })
    await I.seePanelWidth({ id: "left", width, tolerance: 2 })
  })
})
