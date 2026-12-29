import { ListboxModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

/** Clicks the empty area beside the list, then tabs into it */
async function tabToContent(page: Page) {
  await page.click("main.listbox", { position: { x: 300, y: 30 }, force: true })
  await page.keyboard.press("Tab")
  await I.seeListIsFocused()
}

let I: ListboxModel

test.describe("listbox / grid", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel({ page })
    await page.goto("/listbox/grid")
  })

  test("[rtl] grid arrow keys should be mirrored", async ({ page, controls, ui }) => {
    await ui.clickControls()
    await controls.select("dir", "rtl")
    await tabToContent(page)
    await I.seeItemIsHighlighted("Oleg Chursin")
    await I.pressKey("ArrowLeft")
    await I.seeItemIsHighlighted("Christopher Sardegna")
    await I.pressKey("ArrowRight")
    await I.seeItemIsHighlighted("Oleg Chursin")
  })
})
