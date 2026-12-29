import { ComboboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / grouped", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/grouped")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("should navigate in grouped order", async () => {
    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Apple")

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Apricot")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Banana")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Cherry")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Avocado")
  })

  test("arrow keys skip a disabled item", async () => {
    // "c" shows Avocado, Broccoli, Carrot, the disabled Celery, then Apricot and Cherry
    await I.focusInput()
    await I.type("c")
    await I.seeItemIsHighlighted("Avocado")
    await I.pressKey("ArrowDown", 2)
    await I.seeItemIsHighlighted("Carrot")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Apricot")
  })

  test("hovering a disabled item keeps the highlight", async () => {
    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Apple")
    await I.hoverItem("Celery")
    await I.seeItemIsHighlighted("Apple")
  })

  test("clicking a disabled item does not choose it", async () => {
    await I.clickTrigger()
    await I.clickItem("Celery", { force: true })
    await I.seeContent()
    await I.seeInputValue("")
  })

  test("should navigate filtered items in grouped order", async () => {
    // "o" matches Avocado, Apricot, Broccoli, Carrot in source order.
    // Groups follow first appearance, so Vegetable comes first
    await I.focusInput()
    await I.type("o")
    await I.seeItemIsHighlighted("Avocado")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Broccoli")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Carrot")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Apricot")
  })
})
