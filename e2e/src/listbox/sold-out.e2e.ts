import { ListboxModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

/** Clicks the empty area beside the list, then tabs into it */
async function tabToContent(page: Page) {
  await page.click("main.listbox", { position: { x: 300, y: 30 }, force: true })
  await page.keyboard.press("Tab")
  await I.seeListIsFocused()
}

let I: ListboxModel

test.describe("listbox / sold out", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel({ page })
    await page.goto("/listbox/sold-out")
  })

  test("tabbing in highlights the first selected item that isn't disabled", async ({ page }) => {
    await tabToContent(page)
    await I.seeItemIsHighlighted("Cherry")
  })

  test("Enter keeps the highlighted item selected once it's disabled", async ({ page }) => {
    await tabToContent(page)
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Grape")
    await I.seeItemIsDisabled("Grape")

    await I.pressKey("Enter")
    await I.seeItemIsSelected("Grape")
  })

  test("Space keeps the highlighted item selected once it's disabled", async ({ page }) => {
    await tabToContent(page)
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Grape")
    await I.seeItemIsDisabled("Grape")

    await I.pressKey("Space")
    await I.seeItemIsSelected("Grape")
  })

  test("arrow keys continue from the highlighted item once it's disabled", async ({ page }) => {
    await tabToContent(page)
    await I.pressKey("ArrowDown")
    await I.seeItemIsDisabled("Grape")

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Mango")
  })
})
