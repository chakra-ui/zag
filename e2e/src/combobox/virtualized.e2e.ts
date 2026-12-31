import { ComboboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / virtualized", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/virtualized")
  })

  test("arrow keys reach items that aren't rendered yet", async () => {
    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Zambia")
    await I.dontSeeItem("Tunisia")

    await I.pressKey("End")
    await I.seeItemIsHighlighted("Tunisia")
    await I.seeItemIsInView("Tunisia")
    await I.seeHighlightedItemIsActiveDescendant()

    await I.pressKey("Enter")
    await I.seeInputValue("Tunisia")
  })

  test("wraps from the first item to the last", async () => {
    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Zambia")

    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Tunisia")
    await I.seeItemIsInView("Tunisia")
  })

  test("filters items that aren't rendered", async () => {
    await I.focusInput()
    await I.type("tuni")
    await I.seeItems(["Tunisia"])

    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeInputValue("Tunisia")
  })

  test("reopening scrolls the chosen item into view", async () => {
    await I.focusInput()
    await I.pressKey("ArrowUp")
    await I.pressKey("Enter")
    await I.seeInputValue("Tunisia")

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Tunisia")
    await I.seeItemIsInView("Tunisia")
  })

  test("typing scrolls back to the first match", async () => {
    await I.clickTrigger()
    await I.pressKey("End")
    await I.seeItemIsInView("Tunisia")

    await I.type("a")
    await I.seeItemIsInView("Zambia")
  })
})
