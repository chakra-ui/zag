import { expect, type Page, test } from "../../_test"
import { NumberInputModel } from "@zag-js/testing/playwright"
import { input, allowNegatives } from "./_utils"

let I: NumberInputModel

const incrementTrigger = (page: Page) => page.locator("[data-number-input-increment-trigger]")

const decrementTrigger = (page: Page) => page.locator("[data-number-input-decrement-trigger]")

function selectInputText(page: Page) {
  return input(page).selectText()
}

async function seeInputPassesValidation(page: Page) {
  expect(await input(page).evaluate((el: HTMLInputElement) => el.checkValidity())).toBe(true)
}

/** Activates like a screen reader does: a click with no pointer press */
function activate(page: Page, trigger: "increment" | "decrement") {
  const locator = trigger === "increment" ? incrementTrigger(page) : decrementTrigger(page)
  return locator.evaluate((el: HTMLElement) => el.click())
}

async function seeInputIsTextField(page: Page) {
  await expect(input(page)).toHaveRole("textbox")
  await expect(input(page)).not.toHaveAttribute("aria-valuenow")
}

function seeRoleDescription(page: Page, value: string | null) {
  if (value === null) return expect(input(page)).not.toHaveAttribute("aria-roledescription")
  return expect(input(page)).toHaveAttribute("aria-roledescription", value)
}

test.describe("number input", () => {
  test.beforeEach(async ({ page }) => {
    I = new NumberInputModel({ page })
    await page.goto("/number-input/basic")
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("should allow typing empty string value", async () => {
    await I.fillInput("12")
    await I.pressKey("Backspace", 2)
    await I.seeInputValue("")
  })

  test("should clamp value when blurred", async () => {
    await I.fillInput("200")
    await I.seeInputIsInvalid()
    await I.clickOutside()
    await I.seeInputValue("100")
  })

  test("should clamp value when input is empty", async () => {
    await I.fillInput("5")
    await I.pressKey("Backspace")
    await I.clickOutside()
    await I.seeInputValue("")
  })

  test("should not clamp empty value on blur when min is greater than 0", async ({ controls }) => {
    await controls.num("min", "1")
    await I.fillInput("5")
    await I.pressKey("Backspace")
    await I.clickOutside()
    await I.seeInputValue("")
  })

  test("should increment with arrow up", async () => {
    await I.fillInput("5")
    await I.pressKey("ArrowUp")
    await I.seeInputValue("6")
  })

  test("clicking the label focuses the input", async () => {
    await I.clickLabel()
    await I.seeInputIsFocused()
  })

  test("should step by largeStep with page keys", async () => {
    await I.fillInput("10")
    await I.pressKey("PageUp")
    await I.seeInputValue("20")
    await I.pressKey("PageDown")
    await I.seeInputValue("10")
  })

  test("clicking increment", async () => {
    await I.fillInput("5")
    await I.clickIncrementTrigger()
    await I.seeInputValue("6")
  })

  test("should decrement the value", async () => {
    await I.fillInput("5")
    await I.pressKey("ArrowDown", 2)
    await I.seeInputValue("3")
  })

  test("clicking decrement", async () => {
    await I.fillInput("5")
    await I.clickDecrementTrigger()
    await I.seeInputValue("4")
  })

  test("pressing enter should make up/down still work", async () => {
    await I.fillInput("5")
    await I.pressKey("Enter")

    await I.pressKey("ArrowDown")
    await I.seeInputValue("4")

    await I.pressKey("ArrowUp")
    await I.seeInputValue("5")
  })

  test("should set value to min/max on home/end keys", async () => {
    await I.fillInput("5")
    await I.pressKey("Home")
    await I.seeInputValue("0")

    await I.pressKey("End")
    await I.seeInputValue("100")
  })

  test("shift+arrowup: should change 10 steps", async () => {
    await I.fillInput("0")

    await I.pressKey("ArrowUp")
    await I.seeInputValue("1")

    await I.pressKey("Shift+ArrowUp")
    await I.seeInputValue("11")

    await I.pressKey("Shift+ArrowDown")
    await I.seeInputValue("1")

    await I.pressKey("ArrowDown")
    await I.seeInputValue("0")
  })

  test("alt+arrowup: should change by smallStep", async () => {
    await I.fillInput("0")

    await I.pressKey("Alt+ArrowUp")
    await I.seeInputValue("0.1")

    await I.pressKey("Alt+ArrowUp")
    await I.seeInputValue("0.2")

    await I.pressKey("Alt+ArrowDown")
    await I.seeInputValue("0.1")
  })

  test("alt+arrowup: should scale smallStep with a custom step", async ({ controls }) => {
    await controls.num("step", "0.1")

    await I.focusInput()
    await I.type("0.10")
    await I.pressKey("Alt+ArrowUp")
    await I.seeInputValue("0.11")

    await I.pressKey("Alt+ArrowDown")
    await I.seeInputValue("0.1")
  })

  test("should respect custom smallStep and largeStep", async ({ controls }) => {
    await controls.num("largeStep", "5")
    await controls.num("smallStep", "0.25")

    await I.fillInput("0")

    await I.pressKey("Shift+ArrowUp")
    await I.seeInputValue("5")

    await I.pressKey("Alt+ArrowUp")
    await I.seeInputValue("5.25")

    await I.pressKey("Alt+ArrowDown")
    await I.seeInputValue("5")
  })

  test("inc click: should start an empty field at the min", async () => {
    await I.clickIncrementTrigger()
    await I.seeInputValue("0")
  })

  test("dec click: should increment value", async () => {
    await I.fillInput("5")
    await I.clickDecrementTrigger()
    await I.seeInputValue("4")
  })

  test("click: should step once per mouse click", async () => {
    await I.fillInput("5")
    await I.clickIncrementTrigger()
    await I.seeInputValue("6")
    await I.clickIncrementTrigger()
    await I.seeInputValue("7")
  })

  test("should step when a screen reader activates a stepper", async ({ page }) => {
    await I.fillInput("5")
    await activate(page, "increment")
    await I.seeInputValue("6")
    await activate(page, "decrement")
    await activate(page, "decrement")
    await I.seeInputValue("4")
  })

  test("should not step when a screen reader activates a stepper at the max", async ({ page }) => {
    await I.fillInput("100")
    await activate(page, "increment")
    await I.seeInputValue("100")
  })

  test("should not clamp a read-only field on blur", async ({ controls }) => {
    await I.fillInput("50")
    await controls.bool("readOnly")
    await controls.num("max", "10")
    await I.focusInput()
    await I.blurInput()
    await I.seeInputValue("50")
  })

  test("should allow negative integer values", async ({ page }) => {
    await I.fillInput("-12345")
    await seeInputPassesValidation(page)
  })

  test("should allow positive integer values", async ({ page }) => {
    await I.fillInput("12345")
    await seeInputPassesValidation(page)
  })

  test("should allow positive values with decimal point", async ({ page }) => {
    await I.fillInput("0.30")
    await seeInputPassesValidation(page)
  })

  test("should allow negative values with decimal point", async ({ page }) => {
    await I.fillInput("-0.30")
    await seeInputPassesValidation(page)
  })

  test("[formatOptions] pressing enter trigger format", async ({ controls }) => {
    await controls.num("max", "100000")
    await controls.select("formatOptions.style", "currency")
    await controls.select("formatOptions.currency", "USD")

    await I.fillInput("555")
    await I.pressKey("Enter")
    await I.seeInputValue("$555.00")
  })

  test("[formatOptions] blurring should trigger format", async ({ controls }) => {
    await controls.num("max", "100000")
    await controls.select("formatOptions.style", "currency")
    await controls.select("formatOptions.currency", "USD")

    await I.fillInput("555")
    await I.clickOutside()
    await I.seeInputValue("$555.00")
  })

  test("[formatOptions] should maintain cursor position", async ({ controls, ui }) => {
    await controls.num("max", "100000")
    await controls.select("formatOptions.style", "currency")
    await controls.select("formatOptions.currency", "USD")

    await I.fillInput("555")
    await I.clickOutside()
    await I.seeInputValue("$555.00")

    await I.focusInput()
    await ui.moveCaretTo(4)

    await I.type("5")
    await I.seeInputValue("$5555.00")
    await ui.seeCaretAt(5)

    await I.clickOutside()
    await I.seeInputValue("$5,555.00")
  })

  test("should not allow non-numeric characters", async () => {
    await I.focusInput()
    await I.type("abc")
    await I.seeInputValue("")

    await I.type("123xyz")
    await I.seeInputValue("123")
  })

  test("should allow numeric characters", async ({ page, controls }) => {
    await allowNegatives(page, controls)
    await I.focusInput()
    await I.type("123")
    await I.seeInputValue("123")

    await I.type(".45")
    await I.seeInputValue("123.45")

    // Clear and test negative numbers
    await I.fillInput("-67.89")
    await I.seeInputValue("-67.89")
  })

  test("should prevent multiple decimal separators", async () => {
    await I.focusInput()
    await I.type("1.23")
    await I.seeInputValue("1.23")

    // Try to add another decimal point
    await I.type(".45")
    await I.seeInputValue("1.2345")

    // Clear and test starting with decimal
    await I.fillInput(".5")
    await I.seeInputValue(".5")

    // Try to add another decimal
    await I.type(".25")
    await I.seeInputValue(".525")
  })

  test("should handle leading zeros correctly", async () => {
    await I.focusInput()

    // Test typing leading zeros
    await I.type("007")
    await I.seeInputValue("007")

    // Test what happens on blur (should normalize)
    await I.clickOutside()
    await I.seeInputValue("7")

    // Test decimal with leading zeros
    await I.fillInput("0.123")
    await I.seeInputValue("0.123")
    await I.clickOutside()
    await I.seeInputValue("0.123")

    // Test multiple leading zeros with decimal
    await I.fillInput("000.45")
    await I.seeInputValue("000.45")
    await I.clickOutside()
    await I.seeInputValue("0.45")

    // Test just zeros
    await I.fillInput("000")
    await I.seeInputValue("000")
    await I.clickOutside()
    await I.seeInputValue("0")
  })

  test("should handle empty string to valid number transitions", async ({ page, controls }) => {
    await allowNegatives(page, controls)
    await I.focusInput()

    // Type a number, then clear it completely
    await I.fillInput("123")
    await I.seeInputValue("123")

    // Clear using type with empty string
    await I.fillInput("")
    await I.seeInputValue("")

    // Type a new number
    await I.type("456")
    await I.seeInputValue("456")

    // Clear again and type decimal number
    await I.fillInput("")
    await I.seeInputValue("")

    await I.type("7.89")
    await I.seeInputValue("7.89")

    // Clear and type negative number
    await I.fillInput("")
    await I.seeInputValue("")

    await I.type("-10.5")
    await I.seeInputValue("-10.5")

    // Clear and type number starting with decimal
    await I.fillInput("")
    await I.seeInputValue("")

    await I.type(".25")
    await I.seeInputValue(".25")
  })

  test("should handle invalid number sequences", async ({ page, controls }) => {
    await allowNegatives(page, controls)
    await I.focusInput()

    // Test double negative signs
    await I.type("--5")
    await I.seeInputValue("-5")

    // Clear and test new sequence
    await selectInputText(page)
    await I.type("1a2b3")
    await I.seeInputValue("123")

    // Clear and test decimal with invalid chars
    await selectInputText(page)
    await I.type("1.5x")
    await I.seeInputValue("1.5")

    // Clear and test trailing negative
    await selectInputText(page)
    await I.type("123-")
    await I.seeInputValue("123")

    // Clear and test decimal with trailing invalid
    await selectInputText(page)
    await I.type("5.-")
    await I.seeInputValue("5.")
  })

  test("should handle zero variations", async ({ page, controls }) => {
    await allowNegatives(page, controls)
    await I.focusInput()

    // Negative zero is just zero
    await I.type("-0")
    await I.clickOutside()
    await I.seeInputValue("0")

    // Test positive zero (plus sign typically not allowed in number inputs)
    await selectInputText(page)
    await I.focusInput()
    await I.type("+0")
    await I.clickOutside()
    await I.seeInputValue("0")

    // Test decimal zero - should normalize trailing decimal
    await selectInputText(page)
    await I.focusInput()
    await I.type("0.0")
    await I.clickOutside()
    await I.seeInputValue("0")

    // Test leading decimal zero
    await selectInputText(page)
    await I.focusInput()
    await I.type(".0")
    await I.clickOutside()
    await I.seeInputValue("0")

    // Test multiple trailing zeros
    await selectInputText(page)
    await I.focusInput()
    await I.type("0.00")
    await I.clickOutside()
    await I.seeInputValue("0")

    // Test negative decimal zero
    await selectInputText(page)
    await I.focusInput()
    await I.type("-0.0")
    await I.clickOutside()
    await I.seeInputValue("0")
  })

  test("should be a text field so screen readers read the formatted value", async ({ page }) => {
    await seeInputIsTextField(page)
  })

  test("should describe the input as a number field", async ({ page }) => {
    await seeRoleDescription(page, "number field")
  })
})
