import { PinInputModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const clearButton = (page: Page) => page.getByRole("button", { name: "Clear" })
const slot = (page: Page, index: number) => page.locator(`[data-pin-input-input][data-index="${index}"]`)

/** Clicks a button without moving focus to it */
const clickKeepingFocus = (page: Page, name: string) =>
  page.getByRole("button", { name }).evaluate((el) => (el as HTMLElement).click())

/** Inserts several characters at once, like autofill */
async function insertText(page: Page, { index, text }: { index: number; text: string }) {
  await slot(page, index).focus()
  await page.evaluate((text) => document.execCommand("insertText", false, text), text)
}

/** Android keyboards compose every character */
async function composeAndroid(page: Page, { index, char }: { index: number; char: string }) {
  const input = slot(page, index)
  await input.dispatchEvent("compositionstart", { data: "" })
  await input.evaluate((el: HTMLInputElement, char) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(el, char)
    el.dispatchEvent(
      new InputEvent("input", { bubbles: true, data: char, inputType: "insertCompositionText", isComposing: true }),
    )
  }, char)
}

const endComposition = (page: Page, { index, data }: { index: number; data: string }) =>
  slot(page, index).dispatchEvent("compositionend", { data })

async function addRequiredFieldBeforeInputs(page: Page) {
  await page.locator("main form").evaluate((form) => {
    const input = document.createElement("input")
    input.required = true
    input.dataset.testid = "required-field"
    form.prepend(input)
  })
}

const blurInputs = (page: Page) => page.locator("[data-pin-input-input]:focus").blur()

async function trackFormEvents(page: Page) {
  await page.locator("main form").evaluate((form) => {
    form.dataset.submits = "0"
    form.dataset.invalid = "false"
    form.addEventListener("submit", () => (form.dataset.submits = String(Number(form.dataset.submits) + 1)))
    form.addEventListener("invalid", () => (form.dataset.invalid = "true"), true)
  })
}

async function seeFormEvents(page: Page, { submits, invalid }: { submits: number; invalid: boolean }) {
  const form = page.locator("main form")
  await expect(form).toHaveAttribute("data-submits", String(submits))
  await expect(form).toHaveAttribute("data-invalid", String(invalid))
}

let I: PinInputModel

test.describe("pin input", () => {
  test.beforeEach(async ({ page }) => {
    I = new PinInputModel({ page })
    await page.goto("/pin-input/basic")
  })

  test("clicking the label focuses the first input", async () => {
    await I.clickLabel()
    await I.seeInputIsFocused(0)
  })

  test("should group the inputs under the label", async () => {
    await I.seeControlLabel("Enter code:")
  })

  test("on type: should move focus to the next input", async () => {
    await I.fillInput({ index: 0, value: "1" })
    await I.seeInputIsFocused(1)
    await I.fillInput({ index: 1, value: "2" })
    await I.seeInputIsFocused(2)
  })

  test("on backspace (empty): should delete prev char and move back", async () => {
    await I.fillInput({ index: 0, value: "1" })
    await I.fillInput({ index: 1, value: "2" })
    await I.seeInputIsFocused(2)

    await I.pressKey("Backspace")
    await I.seeInputIsFocused(1)
    await I.seeInputValue({ index: 1, value: "" })
  })

  test("on backspace (filled): should clear and move focus back", async () => {
    await I.fillInput({ index: 0, value: "1" })
    await I.fillInput({ index: 1, value: "2" })
    await I.fillInput({ index: 2, value: "3" })

    await I.pressKey("Backspace")
    await I.seeInputIsFocused(1)
    await I.seeInputValue({ index: 2, value: "" })
  })

  test("on arrow: should change focus between inputs", async () => {
    await I.fillInput({ index: 0, value: "1" })
    await I.fillInput({ index: 1, value: "2" })
    await I.fillInput({ index: 2, value: "3" })

    await I.pressKey("ArrowLeft")
    await I.seeInputIsFocused(1)
    await I.pressKey("ArrowRight")
    await I.seeInputIsFocused(2)
  })

  test("on clear: should clear values and focus first", async ({ page }) => {
    await I.fillInput({ index: 0, value: "1" })
    await I.fillInput({ index: 1, value: "2" })
    await I.fillInput({ index: 2, value: "3" })

    await clearButton(page).click()
    await I.seeInputIsFocused(0)
    await I.seeValue(["", "", ""])
  })

  test("on paste: should autofill all fields", async () => {
    await I.focusInput(0)
    await I.paste("123")

    await I.seeValue(["1", "2", "3"])
    await I.seeInputIsFocused(2)
  })

  test("on paste: should autofill when focused field is not empty", async () => {
    await I.fillInput({ index: 0, value: "1" })
    await I.focusInput(0)
    await I.paste("123")

    await I.seeValue(["1", "2", "3"])
    await I.seeInputIsFocused(2)
  })

  test("[different] should allow only single character", async () => {
    await I.fillInput({ index: 0, value: "1" })
    await I.fillInput({ index: 1, value: "2" })
    await I.focusInput(0)
    await I.fillInput({ index: 0, value: "3" })
    await I.seeInputValue({ index: 0, value: "3" })
  })

  test("[same] should allow only single character", async () => {
    await I.fillInput({ index: 0, value: "1" })
    await I.focusInput(0)
    await I.fillInput({ index: 0, value: "1" })
    await I.seeInputValue({ index: 0, value: "1" })
  })

  test("[on edit] should allow to edit the existing value", async () => {
    await I.fillInput({ index: 0, value: "1" })
    await I.fillInput({ index: 1, value: "2" })
    await I.fillInput({ index: 2, value: "3" })
    await I.focusInput(1)
    await I.fillInput({ index: 1, value: "4" })
    await I.seeInputValue({ index: 1, value: "4" })
    await I.seeInputValue({ index: 2, value: "3" })
    await I.seeInputIsFocused(2)
  })

  test("native delete keyboard behavior", async () => {
    await I.fillInput({ index: 0, value: "1" })
    await I.fillInput({ index: 1, value: "2" })
    await I.fillInput({ index: 2, value: "3" })

    await I.focusInput(2)
    await I.pressKey("ControlOrMeta+Backspace")
    await I.seeInputValue({ index: 2, value: "" })

    await I.fillInput({ index: 2, value: "2" })
    await I.focusInput(2)
    await I.pressKey("Home")
    await I.pressKey("Delete")
    await I.seeInputValue({ index: 2, value: "" })
  })

  // --- Home / End ---

  test("home/end: should navigate to first and last filled", async () => {
    await I.fillInput({ index: 0, value: "1" })
    await I.fillInput({ index: 1, value: "2" })
    await I.fillInput({ index: 2, value: "3" })

    await I.pressKey("Home")
    await I.seeInputIsFocused(0)

    await I.pressKey("End")
    await I.seeInputIsFocused(2)
  })

  test("home/end: end with partial fill goes to last filled", async () => {
    await I.fillInput({ index: 0, value: "1" })
    await I.fillInput({ index: 1, value: "2" })

    await I.pressKey("Home")
    await I.seeInputIsFocused(0)

    await I.pressKey("End")
    await I.seeInputIsFocused(1)
  })

  test("ctrl/meta + arrow: should navigate to first and last", async () => {
    await I.fillInput({ index: 0, value: "1" })
    await I.fillInput({ index: 1, value: "2" })
    await I.fillInput({ index: 2, value: "3" })

    await I.pressKey("ControlOrMeta+ArrowLeft")
    await I.seeInputIsFocused(0)

    await I.pressKey("ControlOrMeta+ArrowRight")
    await I.seeInputIsFocused(2)
    await I.seeValue(["1", "2", "3"])
  })

  test("arrow up/down: should navigate to first and last", async () => {
    await I.fillInput({ index: 0, value: "1" })
    await I.fillInput({ index: 1, value: "2" })
    await I.fillInput({ index: 2, value: "3" })

    await I.pressKey("ArrowUp")
    await I.seeInputIsFocused(0)

    await I.pressKey("ArrowDown")
    await I.seeInputIsFocused(2)
  })

  // --- No-holes splice+shift ---

  test("delete: should splice and shift values left (no holes)", async () => {
    await I.fillInput({ index: 0, value: "1" })
    await I.fillInput({ index: 1, value: "2" })
    await I.fillInput({ index: 2, value: "3" })

    await I.focusInput(1)
    await I.pressKey("Delete")

    await I.seeValue(["1", "3", ""])
  })

  test("backspace: should splice and shift values left (no holes)", async () => {
    await I.fillInput({ index: 0, value: "1" })
    await I.fillInput({ index: 1, value: "2" })
    await I.fillInput({ index: 2, value: "3" })

    await I.focusInput(1)
    await I.pressKey("Backspace")

    await I.seeInputIsFocused(0)
    await I.seeValue(["1", "3", ""])
  })

  // --- Focus clamping ---

  test("click: should redirect to insertion point when clicking past filled", async () => {
    await I.fillInput({ index: 0, value: "1" })
    await I.clickInput(2)
    await I.seeInputIsFocused(1)
  })

  test("click: should allow clicking on filled slots", async () => {
    await I.fillInput({ index: 0, value: "1" })
    await I.fillInput({ index: 1, value: "2" })
    await I.fillInput({ index: 2, value: "3" })

    await I.clickInput(0)
    await I.seeInputIsFocused(0)
  })

  test("arrow right: should not go past insertion point", async () => {
    await I.fillInput({ index: 0, value: "1" })
    await I.seeInputIsFocused(1)
    await I.pressKey("ArrowRight")
    await I.seeInputIsFocused(1)
  })

  // --- Same-key skip ---

  test("same key: should advance focus without changing value", async () => {
    await I.fillInput({ index: 0, value: "1" })
    await I.seeInputIsFocused(1)

    await I.clickInput(0)
    await I.seeInputIsFocused(0)
    await I.pressKey("1")

    await I.seeInputValue({ index: 0, value: "1" })
    await I.seeInputIsFocused(1)
  })

  // --- Cut ---

  test("cut: should splice and shift values left (no holes)", async () => {
    await I.clickInput(0)
    await I.type("123")

    await I.clickInput(1)
    await I.pressKey("ControlOrMeta+a")
    await I.pressKey("ControlOrMeta+x")

    await I.seeValue(["1", "3", ""])
  })

  // --- Boundary ---

  test("arrow left: should not go before first input", async () => {
    await I.fillInput({ index: 0, value: "1" })
    await I.clickInput(0)
    await I.pressKey("ArrowLeft")
    await I.seeInputIsFocused(0)
  })

  // --- Roving tabIndex ---

  test("roving tabindex: tab should skip remaining inputs", async ({ page }) => {
    await I.fillInput({ index: 0, value: "1" })
    await I.seeInputIsFocused(1)

    await I.pressKey("Tab")
    await expect(clearButton(page)).toBeFocused()
  })

  test("roving tabindex: shift+tab should re-enter at insertion point", async ({ page }) => {
    await I.fillInput({ index: 0, value: "1" })
    await I.seeInputIsFocused(1)

    await I.pressKey("Tab")
    await expect(clearButton(page)).toBeFocused()

    await I.pressKey("Shift+Tab")
    await I.seeInputIsFocused(1)
  })

  test("roving tabindex: shift+tab with all filled should land on last input", async ({ page }) => {
    await I.fillInput({ index: 0, value: "1" })
    await I.fillInput({ index: 1, value: "2" })
    await I.fillInput({ index: 2, value: "3" })

    await I.pressKey("Tab")
    await expect(clearButton(page)).toBeFocused()

    await I.pressKey("Shift+Tab")
    await I.seeInputIsFocused(2)
  })

  // --- Accessibility ---

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  // --- Paste max length ---

  test("on paste: should truncate to available slots", async () => {
    await I.focusInput(0)
    await I.paste("12345")

    await I.seeValue(["1", "2", "3"])
  })

  // --- Validation ---

  test("non-numeric chars should be rejected in numeric mode", async () => {
    await I.focusInput(0)
    await I.pressKey("a")
    await I.seeInputValue({ index: 0, value: "" })
    await I.seeInputIsFocused(0)

    await I.pressKey("!")
    await I.seeInputValue({ index: 0, value: "" })
    await I.seeInputIsFocused(0)
  })

  // --- Boundary edge cases ---

  test("backspace at index 0: should stay at first input", async () => {
    await I.fillInput({ index: 0, value: "1" })
    await I.clickInput(0)
    await I.pressKey("Backspace")

    await I.seeInputIsFocused(0)
    await I.seeInputValue({ index: 0, value: "" })
  })

  test("delete on empty slot: should do nothing", async () => {
    await I.fillInput({ index: 0, value: "1" })
    // Focus is on second (empty)
    await I.seeInputIsFocused(1)
    await I.pressKey("Delete")

    await I.seeInputIsFocused(1)
    await I.seeValue(["1", "", ""])
  })

  // --- Paste mid-sequence ---

  test("on paste: mid-sequence should preserve left values", async () => {
    await I.fillInput({ index: 0, value: "1" })
    await I.seeInputIsFocused(1)
    await I.paste("89")

    await I.seeValue(["1", "8", "9"])
  })

  // --- Replace value on complete ---

  test("complete then type: should replace focused value", async () => {
    await I.fillInput({ index: 0, value: "1" })
    await I.fillInput({ index: 1, value: "2" })
    await I.fillInput({ index: 2, value: "3" })

    await I.clickInput(1)
    await I.fillInput({ index: 1, value: "9" })
    await I.seeInputValue({ index: 1, value: "9" })
    await I.seeValue(["1", "9", "3"])
  })

  // --- Alphabetic type ---

  test("alphabetic type: should reject numbers", async ({ controls }) => {
    await controls.select("validationType", "alphabetic")
    await I.focusInput(0)

    await I.pressKey("1")
    await I.seeInputValue({ index: 0, value: "" })
    await I.seeInputIsFocused(0)

    await I.pressKey("a")
    await I.seeInputValue({ index: 0, value: "a" })
    await I.seeInputIsFocused(1)
  })

  // --- RTL ---

  test("rtl: arrow keys should be reversed", async ({ controls }) => {
    await controls.select("dir", "rtl")

    await I.fillInput({ index: 0, value: "1" })
    await I.fillInput({ index: 1, value: "2" })
    await I.fillInput({ index: 2, value: "3" })

    // In RTL, ArrowLeft should go forward (next), ArrowRight should go backward (prev)
    await I.pressKey("ArrowRight")
    await I.seeInputIsFocused(1)
    await I.pressKey("ArrowLeft")
    await I.seeInputIsFocused(2)
  })

  test("rtl: ctrl/meta + arrow should be reversed", async ({ controls }) => {
    await controls.select("dir", "rtl")

    await I.fillInput({ index: 0, value: "1" })
    await I.fillInput({ index: 1, value: "2" })
    await I.fillInput({ index: 2, value: "3" })

    await I.pressKey("ControlOrMeta+ArrowRight")
    await I.seeInputIsFocused(0)
    await I.pressKey("ControlOrMeta+ArrowLeft")
    await I.seeInputIsFocused(2)
  })

  // --- Form validation ---

  test("enter: should report an incomplete required value", async ({ page, controls }) => {
    await controls.bool("required")
    await trackFormEvents(page)
    await I.fillInput({ index: 0, value: "1" })
    await I.pressKey("Enter")
    await seeFormEvents(page, { submits: 0, invalid: true })
    await I.seeInputIsFocused(1)
  })

  test("enter: should submit a complete value", async ({ page, controls }) => {
    await controls.bool("required")
    await trackFormEvents(page)
    await I.fillInput({ index: 0, value: "1" })
    await I.fillInput({ index: 1, value: "2" })
    await I.fillInput({ index: 2, value: "3" })
    await I.pressKey("Enter")
    await seeFormEvents(page, { submits: 1, invalid: false })
  })

  test("enter: should submit an empty optional value", async ({ page }) => {
    await trackFormEvents(page)
    await I.focusInput(0)
    await I.pressKey("Enter")
    await seeFormEvents(page, { submits: 1, invalid: false })
  })

  test("enter: should report an incomplete optional value", async ({ page }) => {
    await trackFormEvents(page)
    await I.fillInput({ index: 0, value: "1" })
    await I.pressKey("Enter")
    await seeFormEvents(page, { submits: 0, invalid: true })
    await I.seeInputIsFocused(1)
  })
})

// --- Controlled ---

test.describe("pin input / controlled", () => {
  test.beforeEach(async ({ page }) => {
    I = new PinInputModel({ page })
    await page.goto("/pin-input/controlled")
  })

  test("should update inputs when value is set externally", async ({ ui }) => {
    await ui.clickButton("Set 1-2-3")
    await I.seeValue(["1", "2", "3"])
  })

  test("should clear inputs when reset externally", async ({ ui }) => {
    await ui.clickButton("Set 1-2-3")
    await I.seeValue(["1", "2", "3"])

    await ui.clickButton("Reset")
    await I.seeValue(["", "", ""])
  })

  test("clearing the value externally moves focus back to the first slot", async ({ page }) => {
    await I.focusInput(0)
    await I.type("12")
    await I.seeInputIsFocused(2)

    await clickKeepingFocus(page, "Reset")
    await I.seeInputIsFocused(0)

    await I.type("9")
    await I.seeValue(["9", "", ""])
  })

  test("clearing the value from outside the field leaves focus where it is", async ({ page, ui }) => {
    await I.focusInput(0)
    await I.type("12")
    await ui.clickButton("Reset")

    await I.seeValue(["", "", ""])
    await expect(page.getByRole("button", { name: "Reset" })).toBeFocused()
  })

  test("should allow typing after external set", async ({ ui }) => {
    await ui.clickButton("Set 1-2-3")
    await I.seeValue(["1", "2", "3"])

    await I.clickInput(0)
    await I.fillInput({ index: 0, value: "9" })
    await I.seeInputValue({ index: 0, value: "9" })
  })
})

test.describe("pin input / transform paste", () => {
  test.beforeEach(async ({ page }) => {
    I = new PinInputModel({ page })
    await page.goto("/pin-input/transform-paste")
  })

  test("data-filled: should be set on filled inputs", async () => {
    await I.fillInput({ index: 0, value: "1" })
    await I.seeInputIsFilled(0)
    await I.dontSeeInputIsFilled(1)
  })

  test("enterkeyhint: last input should have 'done', others 'next'", async () => {
    await I.seeInputEnterKeyHint({ index: 0, hint: "next" })
    await I.seeInputEnterKeyHint({ index: 1, hint: "next" })
    await I.seeInputEnterKeyHint({ index: 2, hint: "done" })
  })

  test("auto submit: should submit form when all inputs filled", async ({ ui }) => {
    await I.fillInput({ index: 0, value: "1" })
    await I.fillInput({ index: 1, value: "2" })
    await I.fillInput({ index: 2, value: "3" })
    await ui.seeInConsole("test")
  })

  test("sanitize value: should strip dashes before filling", async () => {
    await I.focusInput(0)
    await I.paste("1-2-3")

    await I.seeValue(["1", "2", "3"])
  })

  test("normalize value: typed letters are uppercased", async ({ controls }) => {
    await controls.select("validationType", "alphanumeric")
    await I.focusInput(0)
    await I.type("ab")

    await I.seeValue(["A", "B", ""])
  })

  test("normalize value: pasted letters are uppercased", async ({ controls }) => {
    await controls.select("validationType", "alphanumeric")
    await I.focusInput(0)
    await I.paste("ab1")

    await I.seeValue(["A", "B", "1"])
  })

  test("pasting characters that don't match the type reports them", async ({ ui }) => {
    await I.focusInput(0)
    await I.paste("1-2")

    await I.seeValue(["1", "2", ""])
    await ui.seeInConsole("invalid: 1-2 via paste")
  })

  test("typing a character that doesn't match the type reports it", async ({ ui }) => {
    await I.focusInput(0)
    await I.pressKey("a")

    await I.seeValue(["", "", ""])
    await ui.seeInConsole("invalid: a via input-change")
  })

  test("a blocked auto-submit leaves focus on the invalid field", async ({ page }) => {
    await addRequiredFieldBeforeInputs(page)
    await I.focusInput(0)
    await I.type("123")

    await expect(page.getByTestId("required-field")).toBeFocused()
  })

  test("pasting a new code over a complete one submits again", async ({ page }) => {
    await trackFormEvents(page)
    await I.focusInput(0)
    await I.paste("123")
    await seeFormEvents(page, { submits: 1, invalid: false })

    await I.clickInput(0)
    await I.paste("456")
    await I.seeValue(["4", "5", "6"])
    await seeFormEvents(page, { submits: 2, invalid: false })
  })
})

test.describe("pin input [paste focus]", () => {
  test.beforeEach(async ({ page }) => {
    I = new PinInputModel({ page })
    await page.clock.install()
    await page.goto("/pin-input/basic")
    const now = await page.evaluate(() => Date.now())
    await page.clock.pauseAt(now + 60_000)
  })

  test("should keep focus outside when leaving right after paste", async ({ page }) => {
    await I.focusInput(0)
    await I.paste("123")
    await page.keyboard.press("Shift+Tab")
    await I.dontSeeInputIsFocused(0)

    await page.clock.runFor(32)
    await I.seeValue(["1", "2", "3"])
    await I.dontSeeInputIsFocused(0)
    await I.dontSeeInputIsFocused(2)
  })
})

test.describe("pin input / paste", () => {
  test.beforeEach(async ({ page }) => {
    I = new PinInputModel({ page })
    await page.goto("/pin-input/basic")
  })

  test("pasting a code with spaces fills the digits", async () => {
    await I.focusInput(0)
    await I.paste("1 2 3")

    await I.seeValue(["1", "2", "3"])
  })

  test("pasting a code with a dash drops the dash", async () => {
    await I.focusInput(0)
    await I.paste("1-2")

    await I.seeValue(["1", "2", ""])
    await I.seeInputIsFocused(2)
  })

  test("pasting into a filled slot keeps the characters after it", async () => {
    await I.focusInput(0)
    await I.type("123")
    await I.clickInput(0)
    await I.paste("9")

    await I.seeValue(["9", "2", "3"])
    await I.seeInputIsFocused(1)
  })
})

test.describe("pin input / read-only", () => {
  test.beforeEach(async ({ page }) => {
    I = new PinInputModel({ page })
    await page.goto("/pin-input/basic")
  })

  test("backspace, delete and paste don't change the value", async ({ controls }) => {
    await I.focusInput(0)
    await I.type("123")
    await controls.bool("readOnly", true)

    await I.clickInput(2)
    await I.pressKey("Backspace")
    await I.clickInput(0)
    await I.pressKey("Delete")
    await I.paste("999")

    await I.seeValue(["1", "2", "3"])
  })

  test("arrow keys still move between slots", async ({ controls }) => {
    await I.focusInput(0)
    await I.type("123")
    await controls.bool("readOnly", true)

    await I.clickInput(0)
    await I.pressKey("ArrowRight")
    await I.seeInputIsFocused(1)
  })
})

test.describe("pin input / ime", () => {
  test.beforeEach(async ({ page }) => {
    I = new PinInputModel({ page })
    await page.goto("/pin-input/basic")
  })

  test("a composition fills one slot when it ends", async () => {
    await I.focusInput(0)
    await I.setComposition("１")
    await I.commitComposition("1")

    await I.seeValue(["1", "", ""])
    await I.seeInputIsFocused(1)
  })

  test("a full-width digit from an IME is rejected", async () => {
    await I.focusInput(0)
    await I.setComposition("２")
    await I.commitComposition("２")

    await I.seeValue(["", "", ""])
    await I.seeInputIsFocused(0)
  })
})

test.describe("pin input / delete to start", () => {
  test.beforeEach(async ({ page }) => {
    I = new PinInputModel({ page })
    await page.goto("/pin-input/basic")
  })

  test("cmd/ctrl + backspace at the end clears the field", async () => {
    await I.focusInput(0)
    await I.type("123")
    await I.pressKey("ControlOrMeta+Backspace")

    await I.seeValue(["", "", ""])
    await I.seeInputIsFocused(0)
  })

  test("cmd/ctrl + backspace in the middle keeps the characters after the cursor", async () => {
    await I.focusInput(0)
    await I.type("123")
    await I.clickInput(1)
    await I.pressKey("ControlOrMeta+Backspace")

    await I.seeValue(["3", "", ""])
    await I.seeInputIsFocused(0)
  })

  test("cmd/ctrl + backspace doesn't change a read-only value", async ({ controls }) => {
    await I.focusInput(0)
    await I.type("123")
    await controls.bool("readOnly", true)
    await I.clickInput(2)
    await I.pressKey("ControlOrMeta+Backspace")

    await I.seeValue(["1", "2", "3"])
  })
})

test.describe("pin input / multi-character input", () => {
  test.beforeEach(async ({ page }) => {
    I = new PinInputModel({ page })
    await page.goto("/pin-input/basic")
  })

  test("inserting several characters into the first slot fills the next slots", async ({ page }) => {
    await insertText(page, { index: 0, text: "12" })

    await I.seeValue(["1", "2", ""])
    await I.seeInputIsFocused(2)
  })

  test("inserting several characters into a later slot replaces from there", async ({ page }) => {
    await I.focusInput(0)
    await I.type("123")
    await insertText(page, { index: 1, text: "45" })

    await I.seeValue(["1", "4", "5"])
  })

  test("inserting after a slot's character leaves the earlier slots alone", async ({ page, ui }) => {
    await I.focusInput(0)
    await I.type("123")
    await I.seeValue(["1", "2", "3"])
    await I.focusInput(1)
    await ui.seeSelectedText("2")

    await ui.moveCaretTo(1)
    await insertText(page, { index: 1, text: "45" })
    await I.seeValue(["1", "4", "5"])
  })

  test("a full code inserted into a later slot fills from the first slot", async ({ page }) => {
    await I.focusInput(0)
    await I.type("9")
    await insertText(page, { index: 1, text: "456" })

    await I.seeValue(["4", "5", "6"])
    await I.seeIsComplete()
  })
})

test.describe("pin input / otp", () => {
  test.beforeEach(async ({ page, controls }) => {
    I = new PinInputModel({ page })
    await page.goto("/pin-input/basic")
    await controls.bool("otp", true)
  })

  test("only the first slot offers one-time-code autofill", async () => {
    await I.seeInputAutocomplete({ index: 0, value: "one-time-code" })
    await I.seeInputAutocomplete({ index: 1, value: "off" })
    await I.seeInputAutocomplete({ index: 2, value: "off" })
  })

  test("an autofilled code fills every slot", async ({ page }) => {
    await insertText(page, { index: 0, text: "123" })

    await I.seeValue(["1", "2", "3"])
    await I.seeIsComplete()
  })
})

test.describe("pin input / disabled", () => {
  test("disables every slot", async ({ page, controls }) => {
    I = new PinInputModel({ page })
    await page.goto("/pin-input/basic")
    await controls.bool("disabled", true)

    await I.seeIsDisabled()
  })
})

test.describe("pin input / android", () => {
  test.use({ userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/130.0.0.0 Mobile" })

  test.beforeEach(async ({ page }) => {
    I = new PinInputModel({ page })
    await page.goto("/pin-input/basic")
  })

  test("a keyboard that composes every character still fills each slot", async ({ page }) => {
    await I.focusInput(0)
    await composeAndroid(page, { index: 0, char: "1" })

    await I.seeValue(["1", "", ""])
    await I.seeInputIsFocused(1)

    await endComposition(page, { index: 0, data: "1" })
    await I.seeValue(["1", "", ""])
  })
})

test.describe("pin input / state", () => {
  test.beforeEach(async ({ page }) => {
    I = new PinInputModel({ page })
    await page.goto("/pin-input/basic")
  })

  test("the root is focused while any input has focus", async ({ page }) => {
    await I.dontSeeIsFocused()
    await I.focusInput(1)
    await I.seeIsFocused()
    await blurInputs(page)
    await I.dontSeeIsFocused()
  })

  test("the root is filled once any input has a value", async () => {
    await I.dontSeeIsFilled()
    await I.fillInput({ index: 0, value: "1" })
    await I.seeIsFilled()
  })

  test("every input is marked complete when the code is full", async () => {
    await I.focusInput(0)
    await I.type("123")
    await I.seeIsComplete()
  })

  test("inputs ask for a numeric keyboard", async () => {
    await I.seeInputMode({ index: 0, mode: "numeric" })
    await I.seeInputMode({ index: 2, mode: "numeric" })
  })
})

test.describe("pin input / options", () => {
  test.beforeEach(async ({ page }) => {
    I = new PinInputModel({ page })
    await page.goto("/pin-input/basic")
  })

  test("mask renders password inputs", async ({ controls }) => {
    await controls.bool("mask", true)
    await I.seeIsMasked()
  })

  test("alphanumeric accepts letters and digits", async ({ controls }) => {
    await controls.select("validationType", "alphanumeric")
    await I.fillInput({ index: 0, value: "a" })
    await I.fillInput({ index: 1, value: "1" })
    await I.seeValue(["a", "1", ""])
  })
})
