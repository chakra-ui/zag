import { SegmentedControlModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"
import { hideElement } from "../../_utils"

let I: SegmentedControlModel

/** Clicks the page body, so the next Tab enters the control */
const clickMain = (page: Page) => page.click("main")

test.beforeEach(async ({ page }) => {
  I = new SegmentedControlModel({ page })
  await page.goto("/segment-control/basic")
})

test("should have no accessibility violation", async () => {
  await I.checkAccessibility()
})

test("should check the clicked item and move the indicator to it", async () => {
  await I.dontSeeIndicator()
  await I.clickItem("Apples")
  await I.seeItemIsChecked("Apples")
  await I.seeIndicator()

  await I.clickItem("Grapes")
  await I.seeItemIsChecked("Grapes")
  await I.dontSeeItemIsChecked("Apples")
  await I.seeValue("grape")
})

test("should check an item with the keyboard", async () => {
  await I.clickItem("Oranges", { interactionType: "keyboard" })
  await I.seeItemIsChecked("Oranges")
})

test("should move focus and the value with the arrow keys", async ({ page }) => {
  await I.clickItem("Apples")
  await I.pressKey("ArrowRight")
  await I.seeItemIsFocused("Oranges")
  await I.seeItemIsChecked("Oranges")

  await I.pressKey("End")
  await I.seeItemIsChecked("Grapes")

  await clickMain(page)
  await I.pressKey("Tab")
  await I.seeItemIsFocused("Grapes")
  await I.seeItemIsTabbable("Grapes")
})

test("should skip an item the page hides with the arrow keys", async ({ page }) => {
  await hideElement(page.getByRole("radio", { name: "Oranges" }))
  await I.clickItem("Apples")
  await I.pressKey("ArrowRight")
  await I.seeItemIsFocused("Mangoes")
  await I.seeItemIsChecked("Mangoes")
})

test("should disable every item when disabled", async ({ controls }) => {
  await controls.bool("disabled")
  await I.seeItemIsDisabled("Apples")
  await I.clickItem("Apples", { force: true })
  await I.dontSeeItemIsChecked("Apples")
})
