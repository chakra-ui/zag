import { SelectModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: SelectModel

test.describe("select / disabled item", () => {
  test.beforeEach(async ({ page }) => {
    I = new SelectModel({ page })
    await page.goto("/select/disabled-item")
  })

  test("opening by click highlights the first selected item that isn't disabled", async () => {
    await I.clickTrigger()
    await I.seeItemIsHighlighted("Cherry")
  })

  test("opening by keyboard highlights the first selected item that isn't disabled", async () => {
    await I.focusTrigger()
    await I.pressKey("Enter")
    await I.seeItemIsHighlighted("Cherry")
  })

  test("Enter keeps the highlighted item selected once it's disabled", async ({ page }) => {
    await I.clickTrigger()
    await I.seeListIsFocused()
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Grape")
    await I.seeItemIsDisabled("Grape")

    await I.pressKey("Enter")
    await I.seeContent()
    await expect(page.getByRole("combobox")).toContainText("Banana, Cherry, Grape")
  })

  test("Space keeps the highlighted item selected once it's disabled", async ({ page }) => {
    await I.clickTrigger()
    await I.seeListIsFocused()
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Grape")
    await I.seeItemIsDisabled("Grape")

    await I.pressKey("Space")
    await I.seeContent()
    await expect(page.getByRole("combobox")).toContainText("Banana, Cherry, Grape")
  })

  test("the disabled item stays selected and in the trigger", async ({ page }) => {
    await expect(page.getByRole("combobox")).toContainText("Banana, Cherry, Grape")
    await I.clickTrigger()
    await I.seeItemIsSelected("Banana")
  })

  test("arrow keys skip a disabled item", async () => {
    await I.clickTrigger()
    await I.seeListIsFocused()
    await I.seeItemIsHighlighted("Cherry")
    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Apple")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Cherry")
  })

  test("clicking a disabled item keeps it selected and the list open", async ({ page }) => {
    await I.clickTrigger()
    await I.seeListIsFocused()
    await expect(page.getByRole("option", { name: "Banana" })).toBeInViewport()
    await page.getByRole("option", { name: "Banana" }).click({ force: true })
    await I.seeContent()
    await I.seeItemIsSelected("Banana")
  })

  test("hovering a disabled item keeps the highlight", async () => {
    await I.clickTrigger()
    await I.seeItemIsHighlighted("Cherry")
    await I.hoverItem("Banana")
    await I.seeItemIsHighlighted("Cherry")
  })

  test("arrow keys continue from the highlighted item once it's disabled", async () => {
    await I.clickTrigger()
    await I.seeListIsFocused()
    await I.pressKey("ArrowDown")
    await I.seeItemIsDisabled("Grape")

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Mango")
  })
})
