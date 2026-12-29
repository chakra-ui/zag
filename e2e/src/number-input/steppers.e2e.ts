import { expect, type Page, test } from "../../_test"
import { NumberInputModel } from "@zag-js/testing/playwright"
import { input } from "./_utils"

let I: NumberInputModel

const incrementTrigger = (page: Page) => page.locator("[data-number-input-increment-trigger]")

const decrementTrigger = (page: Page) => page.locator("[data-number-input-decrement-trigger]")

async function seeSteppersControlTheInput(page: Page) {
  const id = await input(page).getAttribute("id")
  await expect(incrementTrigger(page)).toHaveAttribute("aria-controls", id!)
  await expect(decrementTrigger(page)).toHaveAttribute("aria-controls", id!)
  await expect(incrementTrigger(page)).toHaveAttribute("aria-label", "increment value")
  await expect(decrementTrigger(page)).toHaveAttribute("aria-label", "decrease value")
}

test.describe("number input / steppers", () => {
  test.beforeEach(async ({ page }) => {
    I = new NumberInputModel({ page })
    await page.goto("/number-input/basic")
  })

  test("should point the steppers at the input", async ({ page }) => {
    await seeSteppersControlTheInput(page)
  })

  test("should disable a stepper as soon as a typed value reaches its bound", async () => {
    await I.fillInput("100")
    // still focused, so this is before any blur
    await I.seeIncrementTriggerIsDisabled()
    await I.dontSeeDecrementTriggerIsDisabled()

    await I.fillInput("0")
    await I.seeDecrementTriggerIsDisabled()
    await I.dontSeeIncrementTriggerIsDisabled()
  })

  test("should ignore a right-click", async () => {
    await I.fillInput("5")
    await I.rightClickIncrementTrigger()
    await I.seeInputValue("5")
  })

  test("should spin from an empty field", async () => {
    await I.clickIncrementTrigger({ delay: 700 })
    const value = Number(await I.grabInputValue())
    expect(value).toBeGreaterThan(1)
  })

  test("should stop spinning at the max", async () => {
    await I.fillInput("97")
    await I.clickIncrementTrigger({ delay: 1000 })
    await I.seeInputValue("100")
  })
})
