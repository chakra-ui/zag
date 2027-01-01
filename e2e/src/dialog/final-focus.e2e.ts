import { DialogModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"
import { disableElement, hideElement } from "../../_utils"

const getRow = (page: Page, name: string) => page.getByRole("row", { name })

const bob = { value: "2" }
const carol = { value: "3" }
const david = { value: "4" }
const eve = { value: "5" }

let I: DialogModel

test.describe("dialog / final focus", () => {
  test.beforeEach(async ({ page }) => {
    I = new DialogModel({ locator: page.getByRole("table") })
    await page.goto("/dialog/multiple-trigger")
  })

  test("moves to the next control when the trigger was hidden while open", async ({ page }) => {
    await I.clickTrigger(bob)
    await I.seeFocusInside()

    await hideElement(page.locator("[data-dialog-trigger][data-value='2']"))
    await I.pressKey("Escape")

    await I.dontSeeContent()
    await I.seeTriggerIsFocused(carol)
  })

  test("moves to the next control when the trigger was disabled while open", async ({ page }) => {
    await I.clickTrigger(bob)
    await I.seeFocusInside()

    await disableElement(page.locator("[data-dialog-trigger][data-value='2']"))
    await I.pressKey("Escape")

    await I.dontSeeContent()
    await I.seeTriggerIsFocused(carol)
  })

  test("moves to the previous control when nothing nearby follows the trigger", async ({ page }) => {
    await I.clickTrigger(eve)
    await I.seeFocusInside()

    await hideElement(getRow(page, "Eve Martinez"))
    await I.pressKey("Escape")

    await I.seeTriggerIsFocused(david)
  })
})
