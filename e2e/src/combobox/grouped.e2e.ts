import { ComboboxModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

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

  test("groups are named by their label, and a group without matches is hidden", async ({ page }) => {
    await I.clickTrigger()
    await expect(page.getByRole("group", { name: "Fruit" })).toBeVisible()
    await expect(page.getByRole("group", { name: "Vegetable" })).toBeVisible()

    await I.type("apple")
    await I.seeItems(["Apple"])
    await expect(page.getByRole("group", { name: "Vegetable" })).toBeHidden()
  })

  test("Home and End go to the first and last item that isn't disabled", async () => {
    await I.clickTrigger()
    await I.pressKey("End")
    await I.seeItemIsHighlighted("Carrot")

    await I.pressKey("Home")
    await I.seeItemIsHighlighted("Apple")
  })

  test("clicking a group's label keeps the list open", async ({ page }) => {
    await I.clickTrigger()
    await page.getByRole("group", { name: "Fruit" }).getByText("Fruit").click()

    await I.seeContent()
    await I.seeInputIsFocused()
  })
})
