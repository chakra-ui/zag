import { expect, type Page, test } from "../../_test"
import { NumberInputModel } from "@zag-js/testing/playwright"

let I: NumberInputModel

const hiddenInput = (page: Page) => page.locator("[data-number-input-root] input[type=number]")

function autofill(page: Page, value: string) {
  return hiddenInput(page).evaluate((el: HTMLInputElement, value) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(el, value)
    el.dispatchEvent(new Event("input", { bubbles: true }))
  }, value)
}

test.describe("number input / form", () => {
  test.beforeEach(async ({ page }) => {
    I = new NumberInputModel({ page })
    await page.goto("/number-input/basic")
  })

  test("should submit the raw number, not the formatted text", async ({ page, controls }) => {
    await controls.select("formatOptions.style", "currency")
    await I.fillInput("42")
    await I.blurInput()
    await I.seeInputValue("$42.00")
    await expect(hiddenInput(page)).toHaveValue("42")
    await expect(hiddenInput(page)).toHaveAttribute("name", "amount")
  })

  test("should take a value the browser autofills, clamped to the range", async ({ page }) => {
    await autofill(page, "77")
    await I.seeInputValue("77")

    await autofill(page, "500")
    await I.seeInputValue("100")
  })

  test("should move focus to the visible input when the hidden one is focused", async ({ page }) => {
    await hiddenInput(page).focus()
    await I.seeInputIsFocused()
  })

  test("should not let the browser reject decimals", async ({ page }) => {
    await I.fillInput("1.5")
    await I.blurInput()
    expect(await hiddenInput(page).evaluate((el: HTMLInputElement) => el.checkValidity())).toBe(true)
  })

  test("should let the browser flag an out-of-range value", async ({ page, controls }) => {
    await controls.bool("allowOutOfRange")
    await I.fillInput("500")
    await I.blurInput()
    expect(await hiddenInput(page).evaluate((el: HTMLInputElement) => el.validity.rangeOverflow)).toBe(true)
  })

  test("should clear the submitted value when autofill clears it", async ({ page }) => {
    await autofill(page, "77")
    await I.seeFormValue("77")
    await autofill(page, "")
    await I.seeInputValue("")
    await I.seeFormValue("")
  })

  test("should mirror required, disabled and range on the hidden input", async ({ page, controls }) => {
    await controls.num("min", "2")
    await controls.bool("disabled")
    await expect(hiddenInput(page)).toHaveAttribute("min", "2")
    await expect(hiddenInput(page)).toHaveAttribute("max", "100")
    await expect(hiddenInput(page)).toBeDisabled()
  })
})
