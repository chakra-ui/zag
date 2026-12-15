import { MenuModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: MenuModel

const trigger = (page: Page) => page.locator("[data-menu-trigger]").first()

async function seeTriggerFocusRing(page: Page, visible: boolean) {
  await expect.poll(() => trigger(page).evaluate((el) => el.matches(":focus-visible"))).toBe(visible)
}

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

  test("mouse, checking a radio item shows no focus ring on the trigger", async ({ page }) => {
    await I.clickTrigger()
    await I.clickItem("Ascending")

    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
    await seeTriggerFocusRing(page, false)
  })

  test("keyboard, checking a radio item shows the focus ring on the trigger", async ({ page }) => {
    await I.focusTrigger()
    await I.pressKey("Enter")
    await I.seeContentIsFocused()
    await I.pressKey("Enter")

    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
    await seeTriggerFocusRing(page, true)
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
