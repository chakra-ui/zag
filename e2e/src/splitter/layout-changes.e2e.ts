import { SplitterModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: SplitterModel

test.describe("splitter / layout changes", () => {
  test.beforeEach(({ page }) => {
    I = new SplitterModel({ page })
  })

  test("a pixel min applies when narrow and the size comes back when wide", async ({ page, ui }) => {
    await page.goto("/splitter/pixel-constraints")
    const wide = await I.grabPanelWidth("sidebar")
    await ui.resizeWindow({ width: 500, height: 800 })
    await I.seePanelWidth("sidebar", 240)
    await ui.resizeWindow({ width: 1280, height: 720 })
    await I.seePanelWidth("sidebar", wide)
  })

  test("hiding and showing a panel keeps the layout", async ({ page, ui }) => {
    await page.goto("/splitter/conditional")
    await I.dragResizeTrigger("left:center", { x: 150 })
    const widths = await I.grabPanelWidths()
    await ui.clickButton("Hide Right")
    await ui.clickButton("Show Right")
    await I.seePanelWidths(widths)
  })
})
