import { NumberInputModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"
import type { controls as controlsFor } from "../_utils"

type Controls = ReturnType<typeof controlsFor>

let I: NumberInputModel

const input = (page: Page) => page.locator("[data-number-input-input]")
const hiddenInput = (page: Page) => page.locator("[data-number-input-root] input[type=number]")
const incrementTrigger = (page: Page) => page.locator("[data-number-input-increment-trigger]")
const decrementTrigger = (page: Page) => page.locator("[data-number-input-decrement-trigger]")

// The example's report outputs
const seeTestIdText = (page: Page, id: string, text: string) => expect(page.getByTestId(id)).toHaveText(text)
const seeChangeReason = (page: Page, reason: string) => seeTestIdText(page, "reason", reason)
const seeCommitReason = (page: Page, reason: string) => seeTestIdText(page, "commit-reason", reason)
const seeCommitValue = (page: Page, value: string) => seeTestIdText(page, "commit-value", value)
const seeCommitCount = (page: Page, count: number) => seeTestIdText(page, "commits", String(count))
const seeFocusReports = (page: Page, reports: string) => seeTestIdText(page, "focus-reports", reports)
const seeInvalidCount = (page: Page, count: number) => seeTestIdText(page, "invalids", String(count))
const seeInvalidReport = (page: Page, report: string) => seeTestIdText(page, "invalid-report", report)

function selectInputText(page: Page) {
  return input(page).selectText()
}

async function insertText(page: Page, text: string) {
  await I.focusInput()
  await page.keyboard.insertText(text)
}

async function allowNegatives(page: Page, controls: Controls) {
  await controls.num("min", "-1000")
  await expect
    .poll(async () => {
      await input(page).fill("")
      await input(page).focus()
      await page.keyboard.insertText("-")
      return input(page).inputValue()
    })
    .toBe("-")
  await input(page).fill("")
}

async function seeInputPassesValidation(page: Page) {
  expect(await input(page).evaluate((el: HTMLInputElement) => el.checkValidity())).toBe(true)
}

/** Activates like a screen reader does: a click with no pointer press */
function activate(page: Page, trigger: "increment" | "decrement") {
  const locator = trigger === "increment" ? incrementTrigger(page) : decrementTrigger(page)
  return locator.evaluate((el: HTMLElement) => el.click())
}

// Pointer lock is granted on Linux but not macOS, and skews synthetic mouse deltas once engaged
function stubPointerLock(page: Page) {
  return page.evaluate(() => {
    Element.prototype.requestPointerLock = () => Promise.resolve()
  })
}

async function scrubBy(page: Page, offset: { x: number; y: number }) {
  await stubPointerLock(page)
  await I.dragScrubber(offset)
}

async function wheelInput(
  page: Page,
  deltaY: number,
  options: { ctrl?: boolean; shift?: boolean; deltaX?: number } = {},
) {
  await I.focusInput()
  const key = options.ctrl ? "Control" : options.shift ? "Shift" : null
  if (key) await page.keyboard.down(key)
  await I.wheelInput({ deltaX: options.deltaX ?? 0, deltaY })
  if (key) await page.keyboard.up(key)
  await page.waitForTimeout(100)
}

/** Whether a horizontal scroll over the input is left for the page to handle */
async function seeHorizontalScrollIsNotBlocked(page: Page) {
  await I.focusInput()
  const prevented = await input(page).evaluate((el) => {
    const event = new WheelEvent("wheel", { deltaX: 100, deltaY: 1, bubbles: true, cancelable: true })
    el.dispatchEvent(event)
    return event.defaultPrevented
  })
  expect(prevented).toBe(false)
}

function autofill(page: Page, value: string) {
  return hiddenInput(page).evaluate((el: HTMLInputElement, value) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(el, value)
    el.dispatchEvent(new Event("input", { bubbles: true }))
  }, value)
}

// these match the delays in the machine
// the machine's spin timing: the first repeat after 400ms, then one step every 60ms
const SPIN_DELAY = 400
const SPIN_INTERVAL = 60
const FRAME = 16

async function pressDown(page: Page, trigger: "increment" | "decrement") {
  await (trigger === "increment" ? incrementTrigger(page) : decrementTrigger(page)).hover()
  await page.mouse.down()
}

async function moveOffIncrementTrigger(page: Page) {
  const box = await incrementTrigger(page).boundingBox()
  if (!box) throw new Error("No increment button found")
  await page.mouse.move(box.x + box.width / 2, box.y + box.height + 60)
}

// Synthetic, so no pointerup or pointerleave follows, leaving cancel as the only way out
function pressIncrementWithTouch(page: Page) {
  return incrementTrigger(page).dispatchEvent("pointerdown", { button: 0, pointerType: "touch" })
}

function releaseIncrementWithTouch(page: Page) {
  return incrementTrigger(page).dispatchEvent("pointerup", { button: 0, pointerType: "touch" })
}

function cancelIncrementTouch(page: Page) {
  return incrementTrigger(page).dispatchEvent("pointercancel", { pointerType: "touch" })
}

async function pressIncrementThenCancelPointer(page: Page) {
  await incrementTrigger(page).dispatchEvent("pointerdown", { button: 0, pointerType: "mouse" })
  await incrementTrigger(page).dispatchEvent("pointercancel", { pointerType: "mouse" })
}

function fireContextMenu(page: Page) {
  return page.evaluate(() => {
    const event = new MouseEvent("contextmenu", { bubbles: true, cancelable: true })
    document.body.dispatchEvent(event)
    return event.defaultPrevented
  })
}

async function seeContextMenuIsSuppressed(page: Page) {
  expect(await fireContextMenu(page)).toBe(true)
}

async function dontSeeContextMenuIsSuppressed(page: Page) {
  expect(await fireContextMenu(page)).toBe(false)
}

async function seeInputIsTextField(page: Page) {
  await expect(input(page)).toHaveRole("textbox")
  await expect(input(page)).not.toHaveAttribute("aria-valuenow")
}

function seeRoleDescription(page: Page, value: string | null) {
  if (value === null) return expect(input(page)).not.toHaveAttribute("aria-roledescription")
  return expect(input(page)).toHaveAttribute("aria-roledescription", value)
}

function seeInputMode(page: Page, mode: string) {
  return expect(input(page)).toHaveAttribute("inputmode", mode)
}

async function seeSteppersControlTheInput(page: Page) {
  const id = await input(page).getAttribute("id")
  await expect(incrementTrigger(page)).toHaveAttribute("aria-controls", id!)
  await expect(decrementTrigger(page)).toHaveAttribute("aria-controls", id!)
  await expect(incrementTrigger(page)).toHaveAttribute("aria-label", "increment value")
  await expect(decrementTrigger(page)).toHaveAttribute("aria-label", "decrease value")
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

  test("scrub: should update value on scrubbing", async ({ page }) => {
    await page.goto("/number-input/scrubber")
    await I.fillInput("50")
    // 2px per step
    await scrubBy(page, { x: 20, y: 0 })
    await I.seeInputValueNear(60)
    await scrubBy(page, { x: -40, y: 0 })
    await I.seeInputValueNear(40)
  })

  test("rtl: scrubbing should be mirrored", async ({ page, controls }) => {
    await page.goto("/number-input/scrubber")
    await controls.select("dir", "rtl")
    await I.fillInput("50")
    // 2px per step
    await scrubBy(page, { x: 20, y: 0 })
    await I.seeInputValueNear(40)
    await scrubBy(page, { x: -40, y: 0 })
    await I.seeInputValueNear(60)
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

  test.describe("selection and typing replacement", () => {
    test("full selection and replacement", async ({ page, controls }) => {
      await I.focusInput()
      await controls.num("max", "1000")

      // Type initial value
      await I.focusInput()
      await I.type("123.45")
      await I.seeInputValue("123.45")

      // Select all and replace
      await selectInputText(page)
      await I.type("999")
      await I.seeInputValue("999")
    })

    test("full selection replacement with decimal", async ({ page, controls }) => {
      await I.focusInput()
      await controls.num("max", "1000")

      // Start with empty input, select all (which is nothing), then type
      await selectInputText(page)
      await I.focusInput()
      await I.type("50.25")
      await I.seeInputValue("50.25")

      // Select all again and replace with different number
      await selectInputText(page)
      await I.type("123.45")
      await I.seeInputValue("123.45")
    })

    test("partial text selection and replacement", async ({ controls, ui }) => {
      await I.focusInput()
      await controls.num("max", "1000")

      // Type initial value
      await I.focusInput()
      await I.type("100.25")
      await I.seeInputValue("100.25")

      // Select partial text and replace
      await ui.selectPartialText("100")
      await ui.seeSelectedText("100")
      await I.focusInput()
      await I.type("200")
      await I.seeInputValue("200.25")
    })

    test("filter invalid characters during selection replacement", async ({ controls, ui }) => {
      await I.focusInput()
      await controls.num("max", "1000")

      // Type initial value
      await I.focusInput()
      await I.type("123.45")
      await I.seeInputValue("123.45")

      // Select partial text and replace with mixed valid/invalid chars
      await ui.selectPartialText("123")
      await ui.seeSelectedText("123")
      await I.focusInput()
      await I.type("abc456def")
      await I.seeInputValue("456.45")
    })

    test("decimal portion selection and replacement", async ({ controls, ui }) => {
      await I.focusInput()
      await controls.num("max", "1000")

      // Type initial value
      await I.focusInput()
      await I.type("100.25")
      await I.seeInputValue("100.25")

      // Select decimal portion and replace
      await ui.selectPartialText("25")
      await ui.seeSelectedText("25")
      await I.focusInput()
      await I.type("75")
      await I.seeInputValue("100.75")
    })
  })

  test.describe("backspace and delete behavior", () => {
    test("deleting decimal point", async ({ controls, ui }) => {
      await I.focusInput()
      await controls.num("max", "1000")

      // Type number with decimal
      await I.focusInput()
      await I.type("123.45")
      await I.seeInputValue("123.45")

      // Move cursor to decimal point and delete it
      await ui.moveCaretTo(3) // Position before decimal point
      await I.pressKey("Delete") // Delete the decimal point
      await I.seeInputValue("12345")
    })

    test("deleting negative sign", async ({ page, controls, ui }) => {
      await allowNegatives(page, controls)
      await I.focusInput()
      await controls.num("max", "1000")

      // Type negative number
      await I.focusInput()
      await I.type("-123.45")
      await I.seeInputValue("-123.45")

      // Move cursor to beginning and delete negative sign
      await ui.moveCaretTo(0)
      await I.pressKey("Delete")
      await I.seeInputValue("123.45")
    })

    test("backspacing through decimal point", async ({ controls, ui }) => {
      await I.focusInput()
      await controls.num("max", "1000")

      // Type number with decimal
      await I.focusInput()
      await I.type("123.45")
      await I.seeInputValue("123.45")

      // Move cursor after decimal point and backspace
      await ui.moveCaretTo(4) // Position after decimal point
      await I.pressKey("Backspace") // Delete the decimal point
      await I.seeInputValue("12345")
    })

    test("backspacing negative sign", async ({ page, controls, ui }) => {
      await allowNegatives(page, controls)
      await I.focusInput()
      await controls.num("max", "1000")

      // Type negative number
      await I.focusInput()
      await I.type("-123")
      await I.seeInputValue("-123")

      // Move cursor after negative sign and backspace
      await ui.moveCaretTo(1) // Position after negative sign
      await I.pressKey("Backspace")
      await I.seeInputValue("123")
    })

    test("deleting digits around decimal", async ({ controls, ui }) => {
      await I.focusInput()
      await controls.num("max", "1000")

      // Type number with decimal
      await I.focusInput()
      await I.type("123.45")
      await I.seeInputValue("123.45")

      // Delete digit before decimal point
      await ui.moveCaretTo(2) // Position before '3'
      await I.pressKey("Delete")
      await I.seeInputValue("12.45")

      // Delete digit after decimal point
      await ui.moveCaretTo(3) // Position before '4'
      await I.pressKey("Delete")
      await I.seeInputValue("12.5")
    })

    test("backspace on leading zero", async ({ controls }) => {
      await I.focusInput()
      await controls.num("max", "1000")

      // Type number with leading zeros
      await I.focusInput()
      await I.type("007")
      await I.seeInputValue("007")

      // Backspace from end
      await I.pressKey("Backspace")
      await I.seeInputValue("00")

      await I.pressKey("Backspace")
      await I.seeInputValue("0")

      await I.pressKey("Backspace")
      await I.seeInputValue("")
    })
  })

  test("should be a text field so screen readers read the formatted value", async ({ page }) => {
    await seeInputIsTextField(page)
  })

  test("should describe the input as a number field", async ({ page }) => {
    await seeRoleDescription(page, "number field")
  })

  test.describe("change and commit reasons", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto("/number-input/controlled")
    })

    test("should report why the value changed", async ({ page }) => {
      await I.fillInput("5")
      await seeChangeReason(page, "input-change")

      await I.focusInput()
      await I.pressKey("ArrowUp")
      await seeChangeReason(page, "keyboard")

      await I.clickIncrementTrigger()
      await seeChangeReason(page, "increment-trigger")

      // blur only reports a reason when it actually changes the value (max is 1000)
      await I.fillInput("5000")
      await I.blurInput()
      await seeChangeReason(page, "input-blur")
    })

    test("should end the press when the pointer is cancelled", async ({ page, ui }) => {
      await I.fillInput("5")
      await I.blurInput()
      await seeCommitCount(page, 1)

      // Without a pointercancel handler the interval keeps climbing on its own.
      await pressIncrementThenCancelPointer(page)
      await seeCommitCount(page, 2)
      const settled = await I.grabInputValue()
      await ui.wait(600)
      await I.seeInputValue(settled ?? "")
    })

    // Touch takes its own PRESS_UP branch, so the mouse tests above say nothing about it.
    test("should step and commit once when a touch taps a stepper", async ({ page }) => {
      await I.fillInput("5")
      await I.blurInput()
      await seeCommitCount(page, 1)

      await pressIncrementWithTouch(page)
      await releaseIncrementWithTouch(page)
      await I.seeInputValue("6")
      await seeCommitCount(page, 2)
      await seeCommitReason(page, "increment-trigger")
    })

    test("should not step when a touch on a stepper turns into a scroll", async ({ page }) => {
      await I.fillInput("5")
      await I.blurInput()
      await seeCommitCount(page, 1)

      await pressIncrementWithTouch(page)
      await cancelIncrementTouch(page)
      await I.seeInputValue("5")
      await seeCommitCount(page, 1)
    })

    test("should suppress the context menu only while a stepper is held", async ({ page }) => {
      await dontSeeContextMenuIsSuppressed(page)

      await pressIncrementWithTouch(page)
      await seeContextMenuIsSuppressed(page)

      await cancelIncrementTouch(page)
      await dontSeeContextMenuIsSuppressed(page)
    })

    test("should report focus and blur as they happen", async ({ page }) => {
      await I.focusInput()
      await seeFocusReports(page, "focus")

      await I.blurInput()
      await seeFocusReports(page, "focus,blur")
    })

    test("should report focus once when a stepper is pressed", async ({ page }) => {
      await I.clickIncrementTrigger()
      await seeFocusReports(page, "focus")
    })

    test("should not report focus when focusInputOnChange is off", async ({ page }) => {
      await page.getByTestId("toggle-focus-on-change").click()
      await I.clickIncrementTrigger()
      await seeFocusReports(page, "-")
    })

    test("should report the offending value when it goes out of range", async ({ page }) => {
      await I.focusInput()
      await I.fillInput("5000")

      // max is 1000, so this reports as soon as the value crosses it
      await seeInvalidCount(page, 1)
      await seeInvalidReport(page, "range-overflow:5000")
    })

    test("should not report again when clamping brings the value back in range", async ({ page }) => {
      await I.focusInput()
      await I.fillInput("5000")
      await seeInvalidCount(page, 1)

      // blur clamps to 1000, which is valid, so nothing further is reported
      await I.blurInput()
      await I.seeInputValue("1000")
      await seeInvalidCount(page, 1)
      await seeInvalidReport(page, "range-overflow:5000")
    })

    test("should report once when an out-of-range value is left unclamped", async ({ page }) => {
      await page.getByTestId("toggle-allow-out-of-range").click()

      await I.focusInput()
      await I.fillInput("5000")
      await seeInvalidCount(page, 1)

      // without clamping the value stays out of range, but it is the same violation
      await I.blurInput()
      await I.seeInputValue("5000")
      await seeInvalidCount(page, 1)
    })

    test("should not report a blur when Enter is pressed", async ({ page }) => {
      await I.focusInput()
      await I.fillInput("5")
      await seeFocusReports(page, "focus")

      await I.pressKey("Enter")
      await I.seeInputIsFocused()
      // the input never lost focus, so no blur should have been reported
      await seeFocusReports(page, "focus")
    })

    test("should commit a programmatic value change", async ({ page }) => {
      await I.fillInput("5")
      await I.blurInput()
      await seeCommitCount(page, 1)

      await page.getByTestId("api-set-value").click()
      await seeCommitCount(page, 2)
    })

    test("should commit the new value, not the previous one", async ({ page }) => {
      await I.fillInput("5")
      await I.blurInput()
      await seeCommitValue(page, "5")

      await I.focusInput()
      await I.pressKey("ArrowUp")
      await seeCommitValue(page, "6")

      await I.clickIncrementTrigger()
      await seeCommitValue(page, "7")
    })

    test("should not commit when focus leaves without a change", async ({ page }) => {
      await I.focusInput()
      await I.blurInput()
      await seeCommitCount(page, 0)

      await I.fillInput("5")
      await I.blurInput()
      await seeCommitCount(page, 1)

      // the value is still 5, so there is nothing new to commit
      await I.focusInput()
      await I.blurInput()
      await seeCommitCount(page, 1)
    })

    test("should not commit a step that is blocked at the max", async ({ page }) => {
      await I.focusInput()
      await I.pressKey("End")
      await I.seeInputValue("1000")
      await seeCommitCount(page, 1)

      // max is 1000, so these keys change nothing
      await I.pressKey("ArrowUp")
      await I.pressKey("End")
      await I.pressKey("PageUp")
      await I.blurInput()
      await seeCommitCount(page, 1)
    })

    test("should commit a clamped value only when it differs from the last commit", async ({ page }) => {
      await I.fillInput("1000")
      await I.blurInput()
      await seeCommitCount(page, 1)

      // 5000 clamps back to 1000, which was already committed
      await I.fillInput("5000")
      await I.blurInput()
      await I.seeInputValue("1000")
      await seeCommitCount(page, 1)
    })

    test("should commit once per settled interaction", async ({ page }) => {
      await I.fillInput("5")
      await I.blurInput()
      await seeCommitCount(page, 1)
      await seeCommitReason(page, "input-blur")

      // a scrub streams many steps but settles once, on release
      await I.dragScrubber({ x: 40, y: 0 })
      await seeCommitCount(page, 2)
      await seeCommitReason(page, "scrub")

      await I.clickIncrementTrigger()
      await seeCommitCount(page, 3)
      await seeCommitReason(page, "increment-trigger")
    })
  })

  test.describe("committing", () => {
    test("should clamp an out-of-range value on Enter", async () => {
      await I.focusInput()
      await I.fillInput("500")
      await I.pressKey("Enter")
      await I.seeInputValue("100")
      await I.seeInputIsFocused()
    })

    test("should keep an out-of-range value when allowed", async ({ controls }) => {
      await controls.bool("allowOutOfRange")
      await I.fillInput("500")
      await I.pressKey("Enter")
      await I.seeInputValue("500")
      await I.blurInput()
      await I.seeInputValue("500")
      await I.seeInputIsInvalid()
    })

    test("should not step past the max when out-of-range values are allowed", async ({ controls }) => {
      await controls.bool("allowOutOfRange")
      await I.fillInput("100")
      await I.pressKey("ArrowUp")
      await I.seeInputValue("100")
      await I.seeIncrementTriggerIsDisabled()
    })

    test("should step back into range from an out-of-range value", async ({ controls }) => {
      await controls.bool("allowOutOfRange")
      await I.fillInput("500")
      await I.clickDecrementTrigger()
      await I.seeInputValue("100")
    })

    test("should start from the min when stepping an empty field", async () => {
      await I.fillInput("")
      await I.pressKey("ArrowUp")
      await I.seeInputValue("0")
    })
  })

  test.describe("typing", () => {
    test("should keep a partial number while typing", async () => {
      await I.fillInput("1.")
      await I.seeInputValue("1.")
      await I.seeFormValue("1")
      await I.type("50")
      await I.seeInputValue("1.50")
      await I.seeFormValue("1.5")
      await I.blurInput()
      await I.seeInputValue("1.5")
    })

    test("should keep the last number while only a minus is typed", async ({ page, controls }) => {
      await allowNegatives(page, controls)
      await I.fillInput("5")
      await selectInputText(page)
      await insertText(page, "-")
      await I.seeInputValue("-")
      await I.seeFormValue("5")
      await I.blurInput()
      await I.seeInputValue("5")
    })

    test("should empty the value when the text is cleared", async () => {
      await I.fillInput("5")
      await I.fillInput("")
      await I.seeFormValue("")
    })

    test("should read Persian digits", async ({ page }) => {
      await I.fillInput("")
      await insertText(page, "۳۴")
      await I.seeFormValue("34")
    })

    test("should read full-width digits", async ({ page }) => {
      await I.fillInput("")
      await insertText(page, "１２")
      await I.seeFormValue("12")
    })

    test("should read a full-width decimal point and thousands separator", async ({ page }) => {
      await I.fillInput("")
      await insertText(page, "３．５")
      await I.seeFormValue("3.5")

      await I.fillInput("")
      await insertText(page, "１，２３４")
      await I.seeFormValue("1234")
    })

    test("should read a Unicode minus", async ({ page, controls }) => {
      await allowNegatives(page, controls)
      await I.fillInput("")
      await insertText(page, "−5")
      await I.seeFormValue("-5")
    })

    test("should not accept a minus when the min is 0 or more", async ({ page }) => {
      await I.fillInput("")
      await insertText(page, "-")
      await I.seeInputValue("")
    })

    test("should accept a minus when out-of-range values are allowed", async ({ page, controls }) => {
      await controls.bool("allowOutOfRange")
      await I.fillInput("")
      await insertText(page, "-5")
      await I.seeInputValue("-5")
    })
  })

  test.describe("snapOnStep", () => {
    test.beforeEach(async ({ controls }) => {
      await controls.bool("snapOnStep")
    })

    test("should step to the next step, not past it", async () => {
      await I.fillInput("5.5")
      await I.pressKey("ArrowUp")
      await I.seeInputValue("6")

      await I.fillInput("5.5")
      await I.pressKey("ArrowDown")
      await I.seeInputValue("5")
    })

    test("should keep stepping by whole steps once on the grid", async () => {
      await I.fillInput("6")
      await I.pressKey("ArrowUp")
      await I.seeInputValue("7")
      await I.pressKey("ArrowDown")
      await I.pressKey("ArrowDown")
      await I.seeInputValue("5")
    })

    test("should reach a max that is not on a step", async ({ controls }) => {
      await controls.num("max", "9.5")
      await I.fillInput("9")
      await I.pressKey("ArrowUp")
      await I.seeInputValue("9.5")
    })

    test("should reach a min that is not on a step", async ({ controls }) => {
      await controls.num("min", "0.5")
      await I.fillInput("1")
      await I.pressKey("ArrowDown")
      await I.seeInputValue("0.5")
    })
  })

  test.describe("wheel", () => {
    test.beforeEach(async ({ controls }) => {
      await controls.bool("allowMouseWheel")
      await I.fillInput("5")
    })

    test("should step on a vertical scroll", async ({ page }) => {
      await wheelInput(page, -100)
      await I.seeInputValue("6")
    })

    test("should step by the large step with shift", async ({ page }) => {
      await wheelInput(page, -100, { shift: true })
      await I.seeInputValue("15")
    })

    test("should step by the large step when the browser turns shift + wheel sideways", async ({ page }) => {
      await wheelInput(page, 0, { shift: true, deltaX: -100 })
      await I.seeInputValue("15")
    })

    test("should let the page scroll sideways", async ({ page }) => {
      await wheelInput(page, 0, { deltaX: 100 })
      await I.seeInputValue("5")
      await seeHorizontalScrollIsNotBlocked(page)
    })

    test("should ignore a pinch-zoom", async ({ page }) => {
      await wheelInput(page, -100, { ctrl: true })
      await I.seeInputValue("5")
    })

    test("should not step a read-only field", async ({ page, controls }) => {
      await controls.bool("readOnly")
      await wheelInput(page, -100)
      await I.seeInputValue("5")
    })
  })

  test("should keep scrubbing when the pixel sensitivity is 0", async ({ page, controls }) => {
    await page.goto("/number-input/scrubber")
    await controls.num("scrubberPixelSensitivity", "0")
    await I.fillInput("5")
    await I.blurInput()
    await scrubBy(page, { x: 20, y: 0 })
    // a broken sensitivity stops after the first step, at 6
    const value = Number(await I.grabInputValue())
    expect(value).toBeGreaterThan(10)
  })

  test("should not scrub a read-only field", async ({ page, controls }) => {
    await page.goto("/number-input/scrubber")
    await I.fillInput("5")
    await I.blurInput()
    await controls.bool("readOnly")
    await scrubBy(page, { x: 40, y: 0 })
    await I.seeInputValue("5")
  })

  test.describe("form", () => {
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
  })
})

test.describe("number input / spin", () => {
  test.beforeEach(async ({ page, ui }) => {
    I = new NumberInputModel({ page })
    await ui.installClock()
    await page.goto("/number-input/basic")
  })

  test("holding increment spins the value up", async ({ page, ui }) => {
    await I.fillInput("10")
    await ui.pauseClock()
    await pressDown(page, "increment")
    await ui.advanceTime(FRAME)
    await I.seeInputValue("11")
    await ui.advanceTime(SPIN_DELAY + SPIN_INTERVAL * 9 - FRAME)
    await ui.mouseup()
    await ui.advanceTime(FRAME)
    await I.seeInputValue("21")
  })

  test("holding decrement spins the value down", async ({ page, ui }) => {
    await I.fillInput("20")
    await ui.pauseClock()
    await pressDown(page, "decrement")
    await ui.advanceTime(FRAME)
    await I.seeInputValue("19")
    await ui.advanceTime(SPIN_DELAY + SPIN_INTERVAL * 9 - FRAME)
    await ui.mouseup()
    await ui.advanceTime(FRAME)
    await I.seeInputValue("9")
  })

  test("spinning pauses while the pointer is off the button and resumes on return", async ({ page, ui }) => {
    await I.fillInput("10")
    await ui.pauseClock()
    await pressDown(page, "increment")
    await ui.advanceTime(SPIN_DELAY + SPIN_INTERVAL * 4)

    await moveOffIncrementTrigger(page)
    await ui.advanceTime(FRAME)
    const paused = Number(await I.grabInputValue())
    await ui.advanceTime(SPIN_INTERVAL * 5)
    await I.seeInputValue(String(paused))

    await incrementTrigger(page).hover()
    await ui.advanceTime(SPIN_INTERVAL + FRAME)
    await I.seeInputValue(String(paused + 1))
    await ui.mouseup()
  })
})

test.describe("number input coverage", () => {
  test.beforeEach(async ({ page }) => {
    I = new NumberInputModel({ page })
    await page.goto("/number-input/basic")
  })

  test.describe("keyboard", () => {
    test("should leave other keys to the input", async () => {
      await I.focusInput()
      await I.type("123")
      await I.pressKey("ArrowLeft")
      await I.type("4")
      await I.seeInputValue("1243")
    })

    test("should step by 0.1 without float noise", async ({ controls }) => {
      await controls.num("step", "0.1")
      await I.fillInput("0.1")
      await I.pressKey("ArrowUp")
      await I.seeInputValue("0.2")
      await I.pressKey("ArrowUp")
      await I.seeInputValue("0.3")
      await I.pressKey("ArrowDown", 3)
      await I.seeInputValue("0")
    })

    test("should start from the max when the range is below 0", async ({ controls }) => {
      await controls.num("min", "-10")
      await controls.num("max", "-5")
      await I.focusInput()
      await I.pressKey("ArrowUp")
      await I.seeInputValue("-5")
    })

    test("should start from the min when the range is above 0", async ({ controls }) => {
      await controls.num("min", "5")
      await I.focusInput()
      await I.pressKey("ArrowDown")
      await I.seeInputValue("5")
    })
  })

  test.describe("read-only", () => {
    test.beforeEach(async ({ controls }) => {
      await I.fillInput("5")
      await controls.bool("readOnly")
    })

    test("should mark the input read-only and disable the steppers", async () => {
      await I.seeInputIsReadOnly()
      await I.seeIncrementTriggerIsDisabled()
      await I.seeDecrementTriggerIsDisabled()
    })

    test("should not step with the keyboard", async () => {
      await I.focusInput()
      await I.pressKey("ArrowUp")
      await I.pressKey("End")
      await I.seeInputValue("5")
    })
  })

  test.describe("disabled", () => {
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

  test.describe("steppers", () => {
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

  test.describe("typing", () => {
    test("should treat whitespace as empty", async () => {
      await I.fillInput("5")
      await I.fillInput("   ")
      await I.seeFormValue("")
    })

    test("should read a thousands separator", async ({ controls }) => {
      await controls.num("max", "10000")
      await I.fillInput("1,234")
      await I.seeFormValue("1234")
    })

    test("should read Arabic digits", async ({ page }) => {
      await I.fillInput("")
      await insertText(page, "٣٤")
      await I.seeFormValue("34")
    })

    test("should read a comma as the decimal point in German", async ({ controls }) => {
      await controls.select("locale", "de-DE")
      await I.fillInput("1,5")
      await I.seeFormValue("1.5")
      await I.blurInput()
      await I.seeInputValue("1,5")
    })
  })

  test.describe("formatting", () => {
    test("should step a currency value and keep its format", async ({ controls }) => {
      await controls.select("formatOptions.style", "currency")
      await I.fillInput("5")
      await I.blurInput()
      await I.seeInputValue("$5.00")
      await I.focusInput()
      await I.pressKey("ArrowUp")
      await I.seeInputValue("$6.00")
      await I.seeFormValue("6")
    })

    test("should reformat when the locale changes", async ({ controls }) => {
      await I.fillInput("1.5")
      await I.blurInput()
      await controls.select("locale", "de-DE")
      await I.seeInputValue("1,5")
      await I.seeFormValue("1.5")
    })

    test("should read a percent as a fraction", async ({ controls }) => {
      await controls.select("formatOptions.style", "percent")
      await controls.num("max", "1")
      await I.fillInput("50%")
      await I.blurInput()
      await I.seeInputValue("50%")
      await I.seeFormValue("0.5")
    })

    test("should not accept a decimal point when no fraction digits are allowed", async ({ controls }) => {
      await controls.num("formatOptions.maximumFractionDigits", "0")
      await I.focusInput()
      await I.type("4.6")
      await I.seeInputValue("46")
    })
  })

  test.describe("wheel", () => {
    test("should not step by default", async ({ page }) => {
      await I.fillInput("5")
      await wheelInput(page, -100)
      await I.seeInputValue("5")
    })

    test("should not step when the input isn't focused", async ({ page, controls, ui }) => {
      await controls.bool("allowMouseWheel")
      await I.fillInput("5")
      await I.blurInput()
      await page.mouse.move(0, 0)
      const box = await input(page).boundingBox()
      await page.mouse.move(box!.x + 20, box!.y + box!.height / 2)
      await page.mouse.wheel(0, -100)
      await ui.wait(100)
      await I.seeInputValue("5")
    })
  })

  test.describe("scrubbing", () => {
    test("should scrub up when dragging up in vertical mode", async ({ page, controls }) => {
      await page.goto("/number-input/scrubber")
      await controls.select("scrubberDirection", "vertical")
      await I.fillInput("50")
      await scrubBy(page, { x: 0, y: -20 })
      await I.seeInputValueNear(60)
    })
  })

  test.describe("form", () => {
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
})

test.describe("number input (controlled)", () => {
  test.beforeEach(async ({ page }) => {
    I = new NumberInputModel({ page })
    await page.goto("/number-input/controlled")
  })

  test("should show a value set by the parent", async ({ page }) => {
    await page.getByTestId("set-simple").click()
    await I.seeInputValue("50.25")
    await page.getByTestId("set-zero").click()
    await I.seeInputValue("0")
  })

  test("should empty the input when the parent sets null", async ({ page }) => {
    await page.getByTestId("set-simple").click()
    await page.getByTestId("clear-value").click()
    await I.seeInputValue("")
  })

  test("should round a parent value to the format's precision", async ({ page }) => {
    await page.getByTestId("precision-2").click()
    await page.getByTestId("set-decimal").click()
    await I.seeInputValue("123.46")
  })

  test("should reformat when the parent changes formatOptions", async ({ page }) => {
    await I.fillInput("5")
    await I.blurInput()
    await page.getByTestId("currency-format").click()
    await I.seeInputValue("$5.00")
  })

  test("should spin to the max and commit once on release", async ({ page }) => {
    await I.fillInput("998")
    await I.blurInput()
    await seeCommitCount(page, 1)
    await I.clickIncrementTrigger({ delay: 1000 })
    await I.seeInputValue("1000")
    await seeCommitCount(page, 2)
    await seeCommitValue(page, "1000")
  })
})

test.describe("number input on iPhone", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "platform", { get: () => "iPhone" })
      Object.defineProperty(navigator, "userAgentData", { get: () => undefined })
    })
    I = new NumberInputModel({ page })
    await page.goto("/number-input/basic")
  })

  test("should skip the role description so VoiceOver announces the required state", async ({ page }) => {
    await seeRoleDescription(page, null)
  })

  test("should show the decimal keyboard when the value can't be negative", async ({ page }) => {
    await seeInputMode(page, "decimal")
  })

  test("should show a keyboard with a minus key when negatives are allowed", async ({ page, controls }) => {
    await allowNegatives(page, controls)
    await seeInputMode(page, "text")
  })
})
