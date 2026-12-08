import { RadioGroupModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: RadioGroupModel

/** Clicks the page body, so the next Tab enters the group */
const clickMain = (page: Page) => page.click("main")

async function seeFormValue(page: Page, value: string | null) {
  const result = await page.evaluate(() => new FormData(document.querySelector("form")!).get("fruit"))
  expect(result).toBe(value)
}

test.beforeEach(async ({ page }) => {
  I = new RadioGroupModel({ page })
  await page.goto("/radio-group/basic")
})

test("should have no accessibility violation", async () => {
  await I.checkAccessibility()
})

test("should have aria-labelledby on root", async () => {
  await I.seeIsLabelled()
})

test("should be checked when clicked", async () => {
  await I.clickItem("Apples")
  await I.seeItemIsChecked("Apples")

  await I.clickItem("Grapes")
  await I.seeItemIsChecked("Grapes")
})

test("should be focused when page is tabbed", async ({ page }) => {
  await clickMain(page)
  await I.pressKey("Tab")
  await I.seeItemIsFocused("Apples")
})

test("should be checked when spacebar is pressed while focused", async ({ page }) => {
  await clickMain(page)
  await I.pressKey("Tab")
  await I.pressKey(" ")
  await I.seeItemIsChecked("Apples")
})

test("should have disabled attributes when disabled", async ({ controls }) => {
  await controls.bool("disabled")
  await I.seeItemIsDisabled("Apples")
})

test("should not be focusable when disabled", async ({ page, controls }) => {
  await controls.bool("disabled")
  await clickMain(page)
  await I.pressKey("Tab")
  await I.dontSeeItemIsFocused("Apples")
})

test("should be focused on active radio item when page is tabbed", async ({ page }) => {
  await I.clickItem("Grapes")
  await I.seeItemIsChecked("Grapes")

  await clickMain(page)
  await I.pressKey("Tab")
  await I.seeItemIsFocused("Grapes")
})

test("should check items when navigating by arrows", async () => {
  await I.clickItem("Apples")
  await I.seeItemIsChecked("Apples")

  await I.pressKey("ArrowDown")
  await I.pressKey("ArrowDown")
  await I.pressKey("ArrowDown")

  await I.seeItemIsChecked("Grapes")
})

test("should keep data-focus-visible when navigating by arrows", async ({ page }) => {
  await clickMain(page)
  await I.pressKey("Tab")

  await I.seeItemIsFocused("Apples")
  await I.seeItemIsFocusVisible("Apples")

  await I.pressKey("ArrowDown")
  await I.pressKey("ArrowDown")
  await I.pressKey("ArrowDown")

  await I.seeItemIsFocused("Grapes")
  await I.seeItemIsFocusVisible("Grapes")
})

test("should apply data-focus-visible after mouse click then arrow navigation", async () => {
  await I.clickItem("Apples")
  await I.seeItemIsChecked("Apples")

  // Initially focused via pointer, focus-visible should not be present
  await I.seeItemIsFocused("Apples")
  await I.dontSeeItemIsFocusVisible("Apples")

  await I.pressKey("ArrowDown")
  await I.pressKey("ArrowDown")
  await I.pressKey("ArrowDown")

  await I.seeItemIsFocused("Grapes")
  await I.seeItemIsFocusVisible("Grapes")
})

test("should sync the native input when the value changes while disabled", async ({ controls, ui }) => {
  await I.clickItem("Apples")
  await controls.bool("disabled")
  await ui.clickButton("Set to Mangoes")
  await controls.bool("disabled", false)

  await I.seeItemIsChecked("Mangoes")
})

test("should submit the value when read-only", async ({ page, controls }) => {
  await I.clickItem("Apples")
  await controls.bool("readOnly")

  await seeFormValue(page, "apple")
  await I.dontSeeItemIsDisabled("Apples")
})

test("should not change the value when read-only", async ({ page, controls }) => {
  await I.clickItem("Apples")
  await controls.bool("readOnly")

  await I.clickItem("Grapes")
  await I.seeItemIsChecked("Apples")
  await seeFormValue(page, "apple")
})

test("should not submit the value when disabled", async ({ page, controls }) => {
  await I.clickItem("Apples")
  await seeFormValue(page, "apple")

  await controls.bool("disabled")
  await seeFormValue(page, null)
})
