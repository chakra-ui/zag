import { ListboxModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

/** Clicks the empty area beside the list, then tabs into it */
async function tabToContent(page: Page) {
  await page.click("main.listbox", { position: { x: 300, y: 30 }, force: true })
  await page.keyboard.press("Tab")
  await I.seeListIsFocused()
}

let I: ListboxModel

// Grouped order: Fruit (Apple, Apricot, Banana, Cherry), Vegetable (Avocado, Asparagus, Broccoli, Carrot, Celery*)
test.describe("listbox / grouped grid", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel({ page })
    await page.goto("/listbox/grouped-grid")
  })

  // Rows: [Apple, Apricot] [Banana, Cherry] [Avocado, Asparagus] [Broccoli, Carrot] [Celery*]
  test("[grid] should navigate rows in grouped order", async ({ page }) => {
    await tabToContent(page)
    await I.seeItemIsHighlighted("Apple")

    await I.pressKey("ArrowRight")
    await I.seeItemIsHighlighted("Apricot")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Cherry")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Asparagus")
    await I.pressKey("ArrowLeft")
    await I.seeItemIsHighlighted("Avocado")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Broccoli")
    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Avocado")
  })
})
