import { type Page, test } from "../../_test"
import { NumberInputModel } from "@zag-js/testing/playwright"

let I: NumberInputModel

const incrementTrigger = (page: Page) => page.locator("[data-number-input-increment-trigger]")

const decrementTrigger = (page: Page) => page.locator("[data-number-input-decrement-trigger]")

/** Activates like a screen reader does: a click with no pointer press */
function activate(page: Page, trigger: "increment" | "decrement") {
  const locator = trigger === "increment" ? incrementTrigger(page) : decrementTrigger(page)
  return locator.evaluate((el: HTMLElement) => el.click())
}

test.describe("number input / disabled", () => {
  test.beforeEach(async ({ page }) => {
    I = new NumberInputModel({ page })
    await page.goto("/number-input/basic")
  })

  test("should disable the input and the steppers", async ({ page, controls }) => {
    await I.fillInput("5")
    await controls.bool("disabled")
    await I.seeInputIsDisabled()
    await I.seeIncrementTriggerIsDisabled()
    await I.seeDecrementTriggerIsDisabled()
    await activate(page, "increment")
    await I.seeInputValue("5")
  })
})
