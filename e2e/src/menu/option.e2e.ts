import { MenuModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: MenuModel

test.describe("menu option", () => {
  test.beforeEach(async ({ page }) => {
    I = new MenuModel({ page })
    await page.goto("/menu/options")
  })

  test("mouse, should check/uncheck radio item", async () => {
    await I.clickTrigger()
    await I.clickItem("Ascending")

    await I.dontSeeContent()
    await I.seeItemIsChecked("Ascending")

    await I.clickTrigger()
    await I.clickItem("Descending")

    await I.seeItemIsChecked("Descending")
    await I.dontSeeItemIsChecked("Ascending")
  })

  test("mouse, checking a radio item shows no focus ring on the trigger", async () => {
    await I.clickTrigger()
    await I.clickItem("Ascending")

    await I.dontSeeContent()
    await I.dontSeeTriggerIsFocusVisible()
  })

  test("keyboard, checking a radio item shows the focus ring on the trigger", async () => {
    await I.focusTrigger()
    await I.pressKey("Enter")
    await I.seeContentIsFocused()
    await I.pressKey("Enter")

    await I.dontSeeContent()
    await I.seeTriggerIsFocusVisible()
  })

  test("keyboard, should check/uncheck radio item", async () => {
    await I.focusTrigger()
    await I.seeTriggerIsFocused()
    await I.pressKey("Enter")
    await I.seeContentIsFocused()
    await I.pressKey("Enter")

    await I.dontSeeContent()
    await I.seeItemIsChecked("Ascending")

    // navigate the 'Descending' item
    await I.pressKey("Enter")
    await I.seeContentIsFocused()
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")

    await I.seeItemIsChecked("Descending")
    await I.dontSeeItemIsChecked("Ascending")
  })

  test("mouse, should check/uncheck checkbox item", async () => {
    await I.clickTrigger()
    await I.clickItem("Email")

    await I.dontSeeContent()
    await I.seeItemIsChecked("Email")

    await I.clickTrigger()
    await I.clickItem("Phone")

    await I.seeItemIsChecked("Phone")
    await I.seeItemIsChecked("Email")
  })

  test("keyboard, should check/uncheck checkbox item", async () => {
    await I.focusTrigger()
    await I.pressKey("Enter")
    await I.seeContentIsFocused()

    // navigate the 'Email' item
    await I.pressKey("ArrowDown", 3)
    await I.pressKey("Enter")
    await I.seeItemIsChecked("Email")

    // open the menu
    await I.focusTrigger()
    await I.pressKey("Enter")

    // // navigate the 'Phone' item
    await I.pressKey("ArrowDown", 4)
    await I.pressKey("Enter")

    await I.seeItemIsChecked("Email")
    await I.seeItemIsChecked("Phone")
  })
})
