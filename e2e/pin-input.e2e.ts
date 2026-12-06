import { test } from "./_test"
import { PinInputModel } from "./models/pin-input.model"

let I: PinInputModel

test.describe("pin input", () => {
  test.beforeEach(async ({ page }) => {
    I = new PinInputModel(page)
    await I.goto()
  })

  test("should group the inputs under the label", async () => {
    await I.seeInputsAreGroupedUnderLabel("Enter code:")
  })

  test("on type: should move focus to the next input", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.seeInputIsFocused(2)
    await I.fillInput({ index: 2, value: "2" })
    await I.seeInputIsFocused(3)
  })

  test("on backspace (empty): should delete prev char and move back", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.fillInput({ index: 2, value: "2" })
    await I.seeInputIsFocused(3)

    await I.pressKey("Backspace")
    await I.seeInputIsFocused(2)
    await I.seeInputHasValue({ index: 2, value: "" })
  })

  test("on backspace (filled): should clear and move focus back", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.fillInput({ index: 2, value: "2" })
    await I.fillInput({ index: 3, value: "3" })

    await I.pressKey("Backspace")
    await I.seeInputIsFocused(2)
    await I.seeInputHasValue({ index: 3, value: "" })
  })

  test("on arrow: should change focus between inputs", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.fillInput({ index: 2, value: "2" })
    await I.fillInput({ index: 3, value: "3" })

    await I.pressKey("ArrowLeft")
    await I.seeInputIsFocused(2)
    await I.pressKey("ArrowRight")
    await I.seeInputIsFocused(3)
  })

  test("on clear: should clear values and focus first", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.fillInput({ index: 2, value: "2" })
    await I.fillInput({ index: 3, value: "3" })

    await I.clickClear()
    await I.seeInputIsFocused(1)
    await I.seeValues("", "", "")
  })

  test("on paste: should autofill all fields", async ({ context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    await I.focusInput(1)
    await I.paste("123")

    await I.seeValues("1", "2", "3")
    await I.seeInputIsFocused(3)
  })

  test("on paste: should autofill when focused field is not empty", async ({ context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    await I.fillInput({ index: 1, value: "1" })
    await I.focusInput(1)
    await I.paste("123")

    await I.seeValues("1", "2", "3")
    await I.seeInputIsFocused(3)
  })

  test("[different] should allow only single character", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.fillInput({ index: 2, value: "2" })
    await I.focusInput(1)
    await I.fillInput({ index: 1, value: "3" })
    await I.seeInputHasValue({ index: 1, value: "3" })
  })

  test("[same] should allow only single character", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.focusInput(1)
    await I.fillInput({ index: 1, value: "1" })
    await I.seeInputHasValue({ index: 1, value: "1" })
  })

  test("[on edit] should allow to edit the existing value", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.fillInput({ index: 2, value: "2" })
    await I.fillInput({ index: 3, value: "3" })
    await I.focusInput(2)
    await I.fillInput({ index: 2, value: "4" })
    await I.seeInputHasValue({ index: 2, value: "4" })
    await I.seeInputHasValue({ index: 3, value: "3" })
    await I.seeInputIsFocused(3)
  })

  test("native delete keyboard behavior", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.fillInput({ index: 2, value: "2" })
    await I.fillInput({ index: 3, value: "3" })

    await I.focusInput(3)
    await I.pressKey("ControlOrMeta+Backspace")
    await I.seeInputHasValue({ index: 3, value: "" })

    await I.fillInput({ index: 3, value: "2" })
    await I.focusInput(3)
    await I.pressKey("Home")
    await I.pressKey("Delete")
    await I.seeInputHasValue({ index: 3, value: "" })
  })

  // --- Home / End ---

  test("home/end: should navigate to first and last filled", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.fillInput({ index: 2, value: "2" })
    await I.fillInput({ index: 3, value: "3" })

    await I.pressKey("Home")
    await I.seeInputIsFocused(1)

    await I.pressKey("End")
    await I.seeInputIsFocused(3)
  })

  test("home/end: end with partial fill goes to last filled", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.fillInput({ index: 2, value: "2" })

    await I.pressKey("Home")
    await I.seeInputIsFocused(1)

    await I.pressKey("End")
    await I.seeInputIsFocused(2)
  })

  test("ctrl/meta + arrow: should navigate to first and last", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.fillInput({ index: 2, value: "2" })
    await I.fillInput({ index: 3, value: "3" })

    await I.pressKey("ControlOrMeta+ArrowLeft")
    await I.seeInputIsFocused(1)

    await I.pressKey("ControlOrMeta+ArrowRight")
    await I.seeInputIsFocused(3)
    await I.seeValues("1", "2", "3")
  })

  test("arrow up/down: should navigate to first and last", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.fillInput({ index: 2, value: "2" })
    await I.fillInput({ index: 3, value: "3" })

    await I.pressKey("ArrowUp")
    await I.seeInputIsFocused(1)

    await I.pressKey("ArrowDown")
    await I.seeInputIsFocused(3)
  })

  // --- No-holes splice+shift ---

  test("delete: should splice and shift values left (no holes)", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.fillInput({ index: 2, value: "2" })
    await I.fillInput({ index: 3, value: "3" })

    await I.focusInput(2)
    await I.pressKey("Delete")

    await I.seeValues("1", "3", "")
  })

  test("backspace: should splice and shift values left (no holes)", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.fillInput({ index: 2, value: "2" })
    await I.fillInput({ index: 3, value: "3" })

    await I.focusInput(2)
    await I.pressKey("Backspace")

    await I.seeInputIsFocused(1)
    await I.seeValues("1", "3", "")
  })

  // --- Focus clamping ---

  test("click: should redirect to insertion point when clicking past filled", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.clickInput(3)
    await I.seeInputIsFocused(2)
  })

  test("click: should allow clicking on filled slots", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.fillInput({ index: 2, value: "2" })
    await I.fillInput({ index: 3, value: "3" })

    await I.clickInput(1)
    await I.seeInputIsFocused(1)
  })

  test("arrow right: should not go past insertion point", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.seeInputIsFocused(2)
    await I.pressKey("ArrowRight")
    await I.seeInputIsFocused(2)
  })

  // --- Same-key skip ---

  test("same key: should advance focus without changing value", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.seeInputIsFocused(2)

    await I.clickInput(1)
    await I.seeInputIsFocused(1)
    await I.pressKey("1")

    await I.seeInputHasValue({ index: 1, value: "1" })
    await I.seeInputIsFocused(2)
  })

  // --- Cut ---

  test("cut: should splice and shift values left (no holes)", async () => {
    await I.clickInput(1)
    await I.fillAll("1", "2", "3")

    await I.clickInput(2)
    await I.pressKey("ControlOrMeta+a")
    await I.pressKey("ControlOrMeta+x")

    await I.seeValues("1", "3", "")
  })

  // --- Boundary ---

  test("arrow left: should not go before first input", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.clickInput(1)
    await I.pressKey("ArrowLeft")
    await I.seeInputIsFocused(1)
  })

  // --- Roving tabIndex ---

  test("roving tabindex: tab should skip remaining inputs", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.seeInputIsFocused(2)

    await I.pressKey("Tab")
    await I.seeClearButtonIsFocused()
  })

  test("roving tabindex: shift+tab should re-enter at insertion point", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.seeInputIsFocused(2)

    await I.pressKey("Tab")
    await I.seeClearButtonIsFocused()

    await I.pressKey("Shift+Tab")
    await I.seeInputIsFocused(2)
  })

  test("roving tabindex: shift+tab with all filled should land on last input", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.fillInput({ index: 2, value: "2" })
    await I.fillInput({ index: 3, value: "3" })

    await I.pressKey("Tab")
    await I.seeClearButtonIsFocused()

    await I.pressKey("Shift+Tab")
    await I.seeInputIsFocused(3)
  })

  // --- Accessibility ---

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility("[data-pin-input-root]")
  })

  // --- Paste max length ---

  test("on paste: should truncate to available slots", async ({ context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    await I.focusInput(1)
    await I.paste("12345")

    await I.seeValues("1", "2", "3")
  })

  // --- Validation ---

  test("non-numeric chars should be rejected in numeric mode", async () => {
    await I.focusInput(1)
    await I.pressKey("a")
    await I.seeInputHasValue({ index: 1, value: "" })
    await I.seeInputIsFocused(1)

    await I.pressKey("!")
    await I.seeInputHasValue({ index: 1, value: "" })
    await I.seeInputIsFocused(1)
  })

  // --- Boundary edge cases ---

  test("backspace at index 0: should stay at first input", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.clickInput(1)
    await I.pressKey("Backspace")

    await I.seeInputIsFocused(1)
    await I.seeInputHasValue({ index: 1, value: "" })
  })

  test("delete on empty slot: should do nothing", async () => {
    await I.fillInput({ index: 1, value: "1" })
    // Focus is on second (empty)
    await I.seeInputIsFocused(2)
    await I.pressKey("Delete")

    await I.seeInputIsFocused(2)
    await I.seeValues("1", "", "")
  })

  // --- Paste mid-sequence ---

  test("on paste: mid-sequence should preserve left values", async ({ context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    await I.fillInput({ index: 1, value: "1" })
    await I.seeInputIsFocused(2)
    await I.paste("89")

    await I.seeValues("1", "8", "9")
  })

  // --- Replace value on complete ---

  test("complete then type: should replace focused value", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.fillInput({ index: 2, value: "2" })
    await I.fillInput({ index: 3, value: "3" })

    await I.clickInput(2)
    await I.fillInput({ index: 2, value: "9" })
    await I.seeInputHasValue({ index: 2, value: "9" })
    await I.seeValues("1", "9", "3")
  })

  // --- Alphabetic type ---

  test("alphabetic type: should reject numbers", async () => {
    await I.controls.select("validationType", "alphabetic")
    await I.focusInput(1)

    await I.pressKey("1")
    await I.seeInputHasValue({ index: 1, value: "" })
    await I.seeInputIsFocused(1)

    await I.pressKey("a")
    await I.seeInputHasValue({ index: 1, value: "a" })
    await I.seeInputIsFocused(2)
  })

  // --- RTL ---

  test("rtl: arrow keys should be reversed", async () => {
    await I.controls.select("dir", "rtl")

    await I.fillInput({ index: 1, value: "1" })
    await I.fillInput({ index: 2, value: "2" })
    await I.fillInput({ index: 3, value: "3" })

    // In RTL, ArrowLeft should go forward (next), ArrowRight should go backward (prev)
    await I.pressKey("ArrowRight")
    await I.seeInputIsFocused(2)
    await I.pressKey("ArrowLeft")
    await I.seeInputIsFocused(3)
  })

  test("rtl: ctrl/meta + arrow should be reversed", async () => {
    await I.controls.select("dir", "rtl")

    await I.fillInput({ index: 1, value: "1" })
    await I.fillInput({ index: 2, value: "2" })
    await I.fillInput({ index: 3, value: "3" })

    await I.pressKey("ControlOrMeta+ArrowRight")
    await I.seeInputIsFocused(1)
    await I.pressKey("ControlOrMeta+ArrowLeft")
    await I.seeInputIsFocused(3)
  })

  // --- Form validation ---

  test("enter: should report an incomplete required value", async () => {
    await I.controls.bool("required")
    await I.trackFormEvents()
    await I.fillInput({ index: 1, value: "1" })
    await I.pressKey("Enter")
    await I.seeFormEvents({ submits: 0, invalid: true })
    await I.seeInputIsFocused(2)
  })

  test("enter: should submit a complete value", async () => {
    await I.controls.bool("required")
    await I.trackFormEvents()
    await I.fillInput({ index: 1, value: "1" })
    await I.fillInput({ index: 2, value: "2" })
    await I.fillInput({ index: 3, value: "3" })
    await I.pressKey("Enter")
    await I.seeFormEvents({ submits: 1, invalid: false })
  })

  test("enter: should submit an empty optional value", async () => {
    await I.trackFormEvents()
    await I.focusInput(1)
    await I.pressKey("Enter")
    await I.seeFormEvents({ submits: 1, invalid: false })
  })

  test("enter: should report an incomplete optional value", async () => {
    await I.trackFormEvents()
    await I.fillInput({ index: 1, value: "1" })
    await I.pressKey("Enter")
    await I.seeFormEvents({ submits: 0, invalid: true })
    await I.seeInputIsFocused(2)
  })
})

// --- Controlled ---

test.describe("pin input / controlled", () => {
  test.beforeEach(async ({ page }) => {
    I = new PinInputModel(page)
    await I.goto("/pin-input/controlled")
  })

  test("should update inputs when value is set externally", async () => {
    await I.clickButton("set-value")
    await I.seeValues("1", "2", "3")
  })

  test("should clear inputs when reset externally", async () => {
    await I.clickButton("set-value")
    await I.seeValues("1", "2", "3")

    await I.clickButton("reset-value")
    await I.seeValues("", "", "")
  })

  test("clearing the value externally moves focus back to the first slot", async () => {
    await I.focusInput(1)
    await I.fillAll("1", "2")
    await I.seeInputIsFocused(3)

    await I.clickButtonKeepingFocus("reset-value")
    await I.seeInputIsFocused(1)

    await I.fillAll("9")
    await I.seeValues("9", "", "")
  })

  test("clearing the value from outside the field leaves focus where it is", async () => {
    await I.focusInput(1)
    await I.fillAll("1", "2")
    await I.clickButton("reset-value")

    await I.seeValues("", "", "")
    await I.seeButtonIsFocused("reset-value")
  })

  test("should allow typing after external set", async () => {
    await I.clickButton("set-value")
    await I.seeValues("1", "2", "3")

    await I.clickInput(1)
    await I.fillInput({ index: 1, value: "9" })
    await I.seeInputHasValue({ index: 1, value: "9" })
  })
})

test.describe("pin input / transform paste", () => {
  test.beforeEach(async ({ page }) => {
    I = new PinInputModel(page)
    await I.goto("/pin-input/transform-paste")
  })

  test("data-filled: should be set on filled inputs", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.seeInputHasAttribute({ index: 1, name: "data-filled" })
    await I.dontSeeInputHasAttribute({ index: 2, name: "data-filled" })
  })

  test("enterkeyhint: last input should have 'done', others 'next'", async () => {
    await I.seeInputHasAttribute({ index: 1, name: "enterkeyhint", value: "next" })
    await I.seeInputHasAttribute({ index: 2, name: "enterkeyhint", value: "next" })
    await I.seeInputHasAttribute({ index: 3, name: "enterkeyhint", value: "done" })
  })

  test("auto submit: should submit form when all inputs filled", async () => {
    await I.fillInput({ index: 1, value: "1" })
    await I.fillInput({ index: 2, value: "2" })
    await I.fillInput({ index: 3, value: "3" })
    await I.seeInConsole("test")
  })

  test("sanitize value: should strip dashes before filling", async ({ context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    await I.focusInput(1)
    await I.paste("1-2-3")

    await I.seeValues("1", "2", "3")
  })

  test("normalize value: typed letters are uppercased", async () => {
    await I.controls.select("validationType", "alphanumeric")
    await I.focusInput(1)
    await I.fillAll("a", "b")

    await I.seeValues("A", "B", "")
  })

  test("normalize value: pasted letters are uppercased", async ({ context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    await I.controls.select("validationType", "alphanumeric")
    await I.focusInput(1)
    await I.paste("ab1")

    await I.seeValues("A", "B", "1")
  })

  test("pasting characters that don't match the type reports them", async ({ context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    await I.focusInput(1)
    await I.paste("1-2")

    await I.seeValues("1", "2", "")
    await I.seeInConsole("invalid: 1-2 via paste")
  })

  test("typing a character that doesn't match the type reports it", async () => {
    await I.focusInput(1)
    await I.pressKey("a")

    await I.seeValues("", "", "")
    await I.seeInConsole("invalid: a via input-change")
  })

  test("a blocked auto-submit leaves focus on the invalid field", async () => {
    await I.addRequiredFieldBeforeInputs()
    await I.focusInput(1)
    await I.fillAll("1", "2", "3")

    await I.seeRequiredFieldIsFocused()
  })

  test("pasting a new code over a complete one submits again", async ({ context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    await I.trackFormEvents()
    await I.focusInput(1)
    await I.paste("123")
    await I.seeFormEvents({ submits: 1, invalid: false })

    await I.clickInput(1)
    await I.paste("456")
    await I.seeValues("4", "5", "6")
    await I.seeFormEvents({ submits: 2, invalid: false })
  })
})

test.describe("pin input [paste focus]", () => {
  test.beforeEach(async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    I = new PinInputModel(page)
    await page.clock.install()
    await I.goto()
    const now = await page.evaluate(() => Date.now())
    await page.clock.pauseAt(now + 60_000)
  })

  test("should keep focus outside when leaving right after paste", async ({ page }) => {
    await I.focusInput(1)
    await I.paste("123")
    await page.keyboard.press("Shift+Tab")
    await I.seeInputIsNotFocused(1)

    await page.clock.runFor(32)
    await I.seeValues("1", "2", "3")
    await I.seeInputIsNotFocused(1)
    await I.seeInputIsNotFocused(3)
  })
})

test.describe("pin input / paste", () => {
  test.beforeEach(async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    I = new PinInputModel(page)
    await I.goto()
  })

  test("pasting a code with spaces fills the digits", async () => {
    await I.focusInput(1)
    await I.paste("1 2 3")

    await I.seeValues("1", "2", "3")
  })

  test("pasting a code with a dash drops the dash", async () => {
    await I.focusInput(1)
    await I.paste("1-2")

    await I.seeValues("1", "2", "")
    await I.seeInputIsFocused(3)
  })

  test("pasting into a filled slot keeps the characters after it", async () => {
    await I.focusInput(1)
    await I.fillAll("1", "2", "3")
    await I.clickInput(1)
    await I.paste("9")

    await I.seeValues("9", "2", "3")
    await I.seeInputIsFocused(2)
  })
})

test.describe("pin input / read-only", () => {
  test.beforeEach(async ({ page }) => {
    I = new PinInputModel(page)
    await I.goto()
  })

  test("backspace, delete and paste don't change the value", async ({ context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    await I.focusInput(1)
    await I.fillAll("1", "2", "3")
    await I.controls.bool("readOnly", true)

    await I.clickInput(3)
    await I.pressKey("Backspace")
    await I.clickInput(1)
    await I.pressKey("Delete")
    await I.paste("999")

    await I.seeValues("1", "2", "3")
  })

  test("arrow keys still move between slots", async () => {
    await I.focusInput(1)
    await I.fillAll("1", "2", "3")
    await I.controls.bool("readOnly", true)

    await I.clickInput(1)
    await I.pressKey("ArrowRight")
    await I.seeInputIsFocused(2)
  })
})

test.describe("pin input / ime", () => {
  test.beforeEach(async ({ page }) => {
    I = new PinInputModel(page)
    await I.goto()
  })

  test("a composition fills one slot when it ends", async () => {
    await I.focusInput(1)
    await I.typeWithIme({ composing: "１", committed: "1" })

    await I.seeValues("1", "", "")
    await I.seeInputIsFocused(2)
  })

  test("a full-width digit from an IME is rejected", async () => {
    await I.focusInput(1)
    await I.typeWithIme({ composing: "２", committed: "２" })

    await I.seeValues("", "", "")
    await I.seeInputIsFocused(1)
  })
})

test.describe("pin input / delete to start", () => {
  test.beforeEach(async ({ page }) => {
    I = new PinInputModel(page)
    await I.goto()
  })

  test("cmd/ctrl + backspace at the end clears the field", async () => {
    await I.focusInput(1)
    await I.fillAll("1", "2", "3")
    await I.pressKey("ControlOrMeta+Backspace")

    await I.seeValues("", "", "")
    await I.seeInputIsFocused(1)
  })

  test("cmd/ctrl + backspace in the middle keeps the characters after the cursor", async () => {
    await I.focusInput(1)
    await I.fillAll("1", "2", "3")
    await I.clickInput(2)
    await I.pressKey("ControlOrMeta+Backspace")

    await I.seeValues("3", "", "")
    await I.seeInputIsFocused(1)
  })

  test("cmd/ctrl + backspace doesn't change a read-only value", async () => {
    await I.focusInput(1)
    await I.fillAll("1", "2", "3")
    await I.controls.bool("readOnly", true)
    await I.clickInput(3)
    await I.pressKey("ControlOrMeta+Backspace")

    await I.seeValues("1", "2", "3")
  })
})

test.describe("pin input / multi-character input", () => {
  test.beforeEach(async ({ page }) => {
    I = new PinInputModel(page)
    await I.goto()
  })

  test("inserting several characters into the first slot fills the next slots", async () => {
    await I.insertText({ index: 1, text: "12" })

    await I.seeValues("1", "2", "")
    await I.seeInputIsFocused(3)
  })

  test("inserting several characters into a later slot replaces from there", async () => {
    await I.focusInput(1)
    await I.fillAll("1", "2", "3")
    await I.insertText({ index: 2, text: "45" })

    await I.seeValues("1", "4", "5")
  })

  test("a full code inserted into a later slot fills from the first slot", async () => {
    await I.focusInput(1)
    await I.fillAll("9")
    await I.insertText({ index: 2, text: "456" })

    await I.seeValues("4", "5", "6")
    await I.seeComplete()
  })
})

test.describe("pin input / otp", () => {
  test.beforeEach(async ({ page }) => {
    I = new PinInputModel(page)
    await I.goto()
    await I.controls.bool("otp", true)
  })

  test("only the first slot offers one-time-code autofill", async () => {
    await I.seeInputHasAttribute({ index: 1, name: "autocomplete", value: "one-time-code" })
    await I.seeInputHasAttribute({ index: 2, name: "autocomplete", value: "off" })
    await I.seeInputHasAttribute({ index: 3, name: "autocomplete", value: "off" })
  })

  test("an autofilled code fills every slot", async () => {
    await I.insertText({ index: 1, text: "123" })

    await I.seeValues("1", "2", "3")
    await I.seeComplete()
  })
})

test.describe("pin input / disabled", () => {
  test("disables every slot", async ({ page }) => {
    I = new PinInputModel(page)
    await I.goto()
    await I.controls.bool("disabled", true)

    await I.seeInputsAreDisabled()
  })
})

test.describe("pin input / android", () => {
  test.use({ userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/130.0.0.0 Mobile" })

  test.beforeEach(async ({ page }) => {
    I = new PinInputModel(page)
    await I.goto()
  })

  test("a keyboard that composes every character still fills each slot", async () => {
    await I.focusInput(1)
    await I.composeAndroid({ index: 1, char: "1" })

    await I.seeValues("1", "", "")
    await I.seeInputIsFocused(2)

    await I.endComposition({ index: 1, data: "1" })
    await I.seeValues("1", "", "")
  })
})

test.describe("pin input / state", () => {
  test.beforeEach(async ({ page }) => {
    I = new PinInputModel(page)
    await I.goto()
  })

  test("the root is focused while any input has focus", async () => {
    await I.dontSeeRootHasAttribute("data-focus")
    await I.focusInput(2)
    await I.seeRootHasAttribute("data-focus")
    await I.blurInputs()
    await I.dontSeeRootHasAttribute("data-focus")
  })

  test("the root is filled once any input has a value", async () => {
    await I.dontSeeRootHasAttribute("data-filled")
    await I.fillInput({ index: 1, value: "1" })
    await I.seeRootHasAttribute("data-filled")
  })

  test("every input is marked complete when the code is full", async () => {
    await I.focusInput(1)
    await I.fillAll("1", "2", "3")
    await I.seeComplete()
  })

  test("inputs ask for a numeric keyboard", async () => {
    await I.seeInputHasAttribute({ index: 1, name: "inputmode", value: "numeric" })
    await I.seeInputHasAttribute({ index: 3, name: "inputmode", value: "numeric" })
  })
})

test.describe("pin input / options", () => {
  test.beforeEach(async ({ page }) => {
    I = new PinInputModel(page)
    await I.goto()
  })

  test("mask renders password inputs", async () => {
    await I.controls.bool("mask", true)
    await I.seeInputsAreMasked()
  })

  test("alphanumeric accepts letters and digits", async () => {
    await I.controls.select("validationType", "alphanumeric")
    await I.fillInput({ index: 1, value: "a" })
    await I.fillInput({ index: 2, value: "1" })
    await I.seeValues("a", "1", "")
  })
})
