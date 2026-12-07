import { expect, test } from "./_test"
import { NumberInputModel } from "./models/number-input.model"

let I: NumberInputModel

test.describe("number input", () => {
  test.beforeEach(async ({ page }) => {
    I = new NumberInputModel(page)
    await I.goto()
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("should allow typing empty string value", async () => {
    await I.type("12")
    await I.pressKey("Backspace", 2)
    await I.seeInputHasValue("")
  })

  test("should clamp value when blurred", async () => {
    await I.type("200")
    await I.seeInputIsInvalid()
    await I.clickOutside()
    await I.seeInputHasValue("100")
  })

  test("should clamp value when input is empty", async () => {
    await I.type("5")
    await I.pressKey("Backspace")
    await I.clickOutside()
    await I.seeInputHasValue("")
  })

  test("should not clamp empty value on blur when min is greater than 0", async () => {
    await I.controls.num("min", "1")
    await I.type("5")
    await I.pressKey("Backspace")
    await I.clickOutside()
    await I.seeInputHasValue("")
  })

  test("should increment with arrow up", async () => {
    await I.type("5")
    await I.pressKey("ArrowUp")
    await I.seeInputHasValue("6")
  })

  test("should step by largeStep with page keys", async () => {
    await I.type("10")
    await I.pressKey("PageUp")
    await I.seeInputHasValue("20")
    await I.pressKey("PageDown")
    await I.seeInputHasValue("10")
  })

  test("clicking increment", async () => {
    await I.type("5")
    await I.clickInc()
    await I.seeInputHasValue("6")
  })

  test("should decrement the value", async () => {
    await I.type("5")
    await I.pressKey("ArrowDown", 2)
    await I.seeInputHasValue("3")
  })

  test("clicking decrement", async () => {
    await I.type("5")
    await I.clickDec()
    await I.seeInputHasValue("4")
  })

  test("pressing enter should make up/down still work", async () => {
    await I.type("5")
    await I.pressKey("Enter")

    await I.pressKey("ArrowDown")
    await I.seeInputHasValue("4")

    await I.pressKey("ArrowUp")
    await I.seeInputHasValue("5")
  })

  test("should set value to min/max on home/end keys", async () => {
    await I.type("5")
    await I.pressKey("Home")
    await I.seeInputHasValue("0")

    await I.pressKey("End")
    await I.seeInputHasValue("100")
  })

  test("shift+arrowup: should change 10 steps", async () => {
    await I.type("0")

    await I.pressKey("ArrowUp")
    await I.seeInputHasValue("1")

    await I.pressKey("Shift+ArrowUp")
    await I.seeInputHasValue("11")

    await I.pressKey("Shift+ArrowDown")
    await I.seeInputHasValue("1")

    await I.pressKey("ArrowDown")
    await I.seeInputHasValue("0")
  })

  test("alt+arrowup: should change by smallStep", async () => {
    await I.type("0")

    await I.pressKey("Alt+ArrowUp")
    await I.seeInputHasValue("0.1")

    await I.pressKey("Alt+ArrowUp")
    await I.seeInputHasValue("0.2")

    await I.pressKey("Alt+ArrowDown")
    await I.seeInputHasValue("0.1")
  })

  test("alt+arrowup: should scale smallStep with a custom step", async () => {
    await I.controls.num("step", "0.1")

    await I.type("0.10", { delay: 20 })
    await I.pressKey("Alt+ArrowUp")
    await I.seeInputHasValue("0.11")

    await I.pressKey("Alt+ArrowDown")
    await I.seeInputHasValue("0.1")
  })

  test("should respect custom smallStep and largeStep", async () => {
    await I.controls.num("largeStep", "5")
    await I.controls.num("smallStep", "0.25")

    await I.type("0")

    await I.pressKey("Shift+ArrowUp")
    await I.seeInputHasValue("5")

    await I.pressKey("Alt+ArrowUp")
    await I.seeInputHasValue("5.25")

    await I.pressKey("Alt+ArrowDown")
    await I.seeInputHasValue("5")
  })

  test("inc click: should start an empty field at the min", async () => {
    await I.clickInc()
    await I.seeInputHasValue("0")
  })

  test("dec click: should increment value", async () => {
    await I.type("5")
    await I.clickDec()
    await I.seeInputHasValue("4")
  })

  test("click: should step once per mouse click", async () => {
    await I.type("5")
    await I.clickInc()
    await I.seeInputHasValue("6")
    await I.clickInc()
    await I.seeInputHasValue("7")
  })

  test("should step when a screen reader activates a stepper", async () => {
    await I.type("5")
    await I.activateInc()
    await I.seeInputHasValue("6")
    await I.activateDec()
    await I.activateDec()
    await I.seeInputHasValue("4")
  })

  test("should not step when a screen reader activates a stepper at the max", async () => {
    await I.type("100")
    await I.activateInc()
    await I.seeInputHasValue("100")
  })

  test("scrub: should update value on scrubbing", async () => {
    await I.goto("/number-input/scrubber")
    await I.type("50")
    // 2px per step
    await I.scrubBy(20)
    await I.seeInputValueIsApprox(60)
    await I.scrubBy(-40)
    await I.seeInputValueIsApprox(40)
  })

  test("rtl: scrubbing should be mirrored", async () => {
    await I.goto("/number-input/scrubber")
    await I.controls.select("dir", "rtl")
    await I.type("50")
    // 2px per step
    await I.scrubBy(20)
    await I.seeInputValueIsApprox(40)
    await I.scrubBy(-40)
    await I.seeInputValueIsApprox(60)
  })

  test("inc longpress: should spin value upwards", async () => {
    await I.type("10")
    await I.mousedownInc()
    await I.seeInputHasValue("11")
    await I.waitForTick(9)
    await I.mouseup()
    await I.seeInputValueIsApprox(21, 1)
  })

  test("should pause spinning while the pointer is off the button and resume on return", async () => {
    await I.type("10")
    await I.mousedownInc()
    await I.waitForTick(5)

    await I.moveOffInc()
    const paused = await I.readInputNumber()
    await I.wait(300)
    await I.seeInputHasValue(String(paused))

    await I.moveOntoInc()
    await I.seeInputHasValue(String(paused + 1))
    await I.mouseup()
  })

  test("dec longpress: should spin value downwards", async () => {
    await I.type("20")
    await I.seeInputHasValue("20")

    await I.mousedownDec()
    await I.seeInputHasValue("19")
    await I.waitForTick(9)

    await I.mouseup()
    await I.seeInputValueIsApprox(9, 1)
  })

  test("should allow negative integer values", async () => {
    await I.type("-12345")
    await I.seeInputIsValid()
  })

  test("should allow positive integer values", async () => {
    await I.type("12345")
    await I.seeInputIsValid()
  })

  test("should allow positive values with decimal point", async () => {
    await I.type("0.30")
    await I.seeInputIsValid()
  })

  test("should allow negative values with decimal point", async () => {
    await I.type("-0.30")
    await I.seeInputIsValid()
  })

  test("[formatOptions] pressing enter trigger format", async () => {
    await I.controls.num("max", "100000")
    await I.controls.select("formatOptions.style", "currency")
    await I.controls.select("formatOptions.currency", "USD")

    await I.type("555")
    await I.pressKey("Enter")
    await I.seeInputHasValue("$555.00")
  })

  test("[formatOptions] blurring should trigger format", async () => {
    await I.controls.num("max", "100000")
    await I.controls.select("formatOptions.style", "currency")
    await I.controls.select("formatOptions.currency", "USD")

    await I.type("555")
    await I.clickOutside()
    await I.seeInputHasValue("$555.00")
  })

  test("[formatOptions] should maintain cursor position", async () => {
    await I.controls.num("max", "100000")
    await I.controls.select("formatOptions.style", "currency")
    await I.controls.select("formatOptions.currency", "USD")

    await I.type("555")
    await I.clickOutside()
    await I.seeInputHasValue("$555.00")

    await I.focusInput()
    await I.moveCaretTo(4)

    await I.typeSequentially("5")
    await I.seeInputHasValue("$5555.00")
    await I.seeCaretAt(5)

    await I.clickOutside()
    await I.seeInputHasValue("$5,555.00")
  })

  test("should not allow non-numeric characters", async () => {
    await I.focusInput()
    await I.typeSequentially("abc")
    await I.seeInputHasValue("")

    await I.typeSequentially("123xyz")
    await I.seeInputHasValue("123")
  })

  test("should allow numeric characters", async () => {
    await I.allowNegatives()
    await I.focusInput()
    await I.typeSequentially("123")
    await I.seeInputHasValue("123")

    await I.typeSequentially(".45")
    await I.seeInputHasValue("123.45")

    // Clear and test negative numbers
    await I.type("-67.89")
    await I.seeInputHasValue("-67.89")
  })

  test("should prevent multiple decimal separators", async () => {
    await I.focusInput()
    await I.typeSequentially("1.23")
    await I.seeInputHasValue("1.23")

    // Try to add another decimal point
    await I.typeSequentially(".45")
    await I.seeInputHasValue("1.2345")

    // Clear and test starting with decimal
    await I.type(".5")
    await I.seeInputHasValue(".5")

    // Try to add another decimal
    await I.typeSequentially(".25")
    await I.seeInputHasValue(".525")
  })

  test("should handle leading zeros correctly", async () => {
    await I.focusInput()

    // Test typing leading zeros
    await I.typeSequentially("007")
    await I.seeInputHasValue("007")

    // Test what happens on blur (should normalize)
    await I.clickOutside()
    await I.seeInputHasValue("7")

    // Test decimal with leading zeros
    await I.type("0.123")
    await I.seeInputHasValue("0.123")
    await I.clickOutside()
    await I.seeInputHasValue("0.123")

    // Test multiple leading zeros with decimal
    await I.type("000.45")
    await I.seeInputHasValue("000.45")
    await I.clickOutside()
    await I.seeInputHasValue("0.45")

    // Test just zeros
    await I.type("000")
    await I.seeInputHasValue("000")
    await I.clickOutside()
    await I.seeInputHasValue("0")
  })

  test("should handle empty string to valid number transitions", async () => {
    await I.allowNegatives()
    await I.focusInput()

    // Type a number, then clear it completely
    await I.type("123")
    await I.seeInputHasValue("123")

    // Clear using type with empty string
    await I.type("")
    await I.seeInputHasValue("")

    // Type a new number
    await I.typeSequentially("456")
    await I.seeInputHasValue("456")

    // Clear again and type decimal number
    await I.type("")
    await I.seeInputHasValue("")

    await I.typeSequentially("7.89")
    await I.seeInputHasValue("7.89")

    // Clear and type negative number
    await I.type("")
    await I.seeInputHasValue("")

    await I.typeSequentially("-10.5")
    await I.seeInputHasValue("-10.5")

    // Clear and type number starting with decimal
    await I.type("")
    await I.seeInputHasValue("")

    await I.typeSequentially(".25")
    await I.seeInputHasValue(".25")
  })

  test("should handle invalid number sequences", async () => {
    await I.allowNegatives()
    await I.focusInput()

    // Test double negative signs
    await I.typeSequentially("--5")
    await I.seeInputHasValue("-5")

    // Clear and test new sequence
    await I.selectInput()
    await I.typeSequentially("1a2b3")
    await I.seeInputHasValue("123")

    // Clear and test decimal with invalid chars
    await I.selectInput()
    await I.typeSequentially("1.5x")
    await I.seeInputHasValue("1.5")

    // Clear and test trailing negative
    await I.selectInput()
    await I.typeSequentially("123-")
    await I.seeInputHasValue("123")

    // Clear and test decimal with trailing invalid
    await I.selectInput()
    await I.typeSequentially("5.-")
    await I.seeInputHasValue("5.")
  })

  test("should handle zero variations", async () => {
    await I.allowNegatives()
    await I.focusInput()

    // Negative zero is just zero
    await I.typeSequentially("-0")
    await I.clickOutside()
    await I.seeInputHasValue("0")

    // Test positive zero (plus sign typically not allowed in number inputs)
    await I.selectInput()
    await I.typeSequentially("+0")
    await I.clickOutside()
    await I.seeInputHasValue("0")

    // Test decimal zero - should normalize trailing decimal
    await I.selectInput()
    await I.typeSequentially("0.0")
    await I.clickOutside()
    await I.seeInputHasValue("0")

    // Test leading decimal zero
    await I.selectInput()
    await I.typeSequentially(".0")
    await I.clickOutside()
    await I.seeInputHasValue("0")

    // Test multiple trailing zeros
    await I.selectInput()
    await I.typeSequentially("0.00")
    await I.clickOutside()
    await I.seeInputHasValue("0")

    // Test negative decimal zero
    await I.selectInput()
    await I.typeSequentially("-0.0")
    await I.clickOutside()
    await I.seeInputHasValue("0")
  })

  test.describe("selection and typing replacement", () => {
    test("full selection and replacement", async () => {
      await I.focusInput()
      await I.controls.num("max", "1000")

      // Type initial value
      await I.typeSequentially("123.45")
      await I.seeInputHasValue("123.45")

      // Select all and replace
      await I.selectInput()
      await I.typeSequentially("999")
      await I.seeInputHasValue("999")
    })

    test("full selection replacement with decimal", async () => {
      await I.focusInput()
      await I.controls.num("max", "1000")

      // Start with empty input, select all (which is nothing), then type
      await I.selectInput()
      await I.typeSequentially("50.25")
      await I.seeInputHasValue("50.25")

      // Select all again and replace with different number
      await I.selectInput()
      await I.typeSequentially("123.45")
      await I.seeInputHasValue("123.45")
    })

    test("partial text selection and replacement", async () => {
      await I.focusInput()
      await I.controls.num("max", "1000")

      // Type initial value
      await I.typeSequentially("100.25")
      await I.seeInputHasValue("100.25")

      // Select partial text and replace
      await I.selectPartialText("100")
      await I.seeSelectedText("100")
      await I.typeSequentially("200")
      await I.seeInputHasValue("200.25")
    })

    test("filter invalid characters during selection replacement", async () => {
      await I.focusInput()
      await I.controls.num("max", "1000")

      // Type initial value
      await I.typeSequentially("123.45")
      await I.seeInputHasValue("123.45")

      // Select partial text and replace with mixed valid/invalid chars
      await I.selectPartialText("123")
      await I.seeSelectedText("123")
      await I.typeSequentially("abc456def")
      await I.seeInputHasValue("456.45")
    })

    test("decimal portion selection and replacement", async () => {
      await I.focusInput()
      await I.controls.num("max", "1000")

      // Type initial value
      await I.typeSequentially("100.25")
      await I.seeInputHasValue("100.25")

      // Select decimal portion and replace
      await I.selectPartialText("25")
      await I.seeSelectedText("25")
      await I.typeSequentially("75")
      await I.seeInputHasValue("100.75")
    })
  })

  test.describe("backspace and delete behavior", () => {
    test("deleting decimal point", async () => {
      await I.focusInput()
      await I.controls.num("max", "1000")

      // Type number with decimal
      await I.typeSequentially("123.45")
      await I.seeInputHasValue("123.45")

      // Move cursor to decimal point and delete it
      await I.moveCaretTo(3) // Position before decimal point
      await I.pressKey("Delete") // Delete the decimal point
      await I.seeInputHasValue("12345")
    })

    test("deleting negative sign", async () => {
      await I.allowNegatives()
      await I.focusInput()
      await I.controls.num("max", "1000")

      // Type negative number
      await I.typeSequentially("-123.45")
      await I.seeInputHasValue("-123.45")

      // Move cursor to beginning and delete negative sign
      await I.moveCaretTo(0)
      await I.pressKey("Delete")
      await I.seeInputHasValue("123.45")
    })

    test("backspacing through decimal point", async () => {
      await I.focusInput()
      await I.controls.num("max", "1000")

      // Type number with decimal
      await I.typeSequentially("123.45")
      await I.seeInputHasValue("123.45")

      // Move cursor after decimal point and backspace
      await I.moveCaretTo(4) // Position after decimal point
      await I.pressKey("Backspace") // Delete the decimal point
      await I.seeInputHasValue("12345")
    })

    test("backspacing negative sign", async () => {
      await I.allowNegatives()
      await I.focusInput()
      await I.controls.num("max", "1000")

      // Type negative number
      await I.typeSequentially("-123")
      await I.seeInputHasValue("-123")

      // Move cursor after negative sign and backspace
      await I.moveCaretTo(1) // Position after negative sign
      await I.pressKey("Backspace")
      await I.seeInputHasValue("123")
    })

    test("deleting digits around decimal", async () => {
      await I.focusInput()
      await I.controls.num("max", "1000")

      // Type number with decimal
      await I.typeSequentially("123.45")
      await I.seeInputHasValue("123.45")

      // Delete digit before decimal point
      await I.moveCaretTo(2) // Position before '3'
      await I.pressKey("Delete")
      await I.seeInputHasValue("12.45")

      // Delete digit after decimal point
      await I.moveCaretTo(3) // Position before '4'
      await I.pressKey("Delete")
      await I.seeInputHasValue("12.5")
    })

    test("backspace on leading zero", async () => {
      await I.focusInput()
      await I.controls.num("max", "1000")

      // Type number with leading zeros
      await I.typeSequentially("007")
      await I.seeInputHasValue("007")

      // Backspace from end
      await I.pressKey("Backspace")
      await I.seeInputHasValue("00")

      await I.pressKey("Backspace")
      await I.seeInputHasValue("0")

      await I.pressKey("Backspace")
      await I.seeInputHasValue("")
    })
  })

  test("should be a text field so screen readers read the formatted value", async () => {
    await I.seeInputIsTextField()
  })

  test("should describe the input as a number field", async () => {
    await I.seeRoleDescription("number field")
  })

  test.describe("change and commit reasons", () => {
    test.beforeEach(async () => {
      await I.goto("/number-input/controlled")
    })

    test("should report why the value changed", async () => {
      await I.fillInput("5")
      await I.seeChangeReason("input-change")

      await I.focusInput()
      await I.pressKey("ArrowUp")
      await I.seeChangeReason("keyboard")

      await I.clickInc()
      await I.seeChangeReason("increment-trigger")

      // blur only reports a reason when it actually changes the value (max is 1000)
      await I.fillInput("5000")
      await I.blurInput()
      await I.seeChangeReason("input-blur")
    })

    test("should end the press when the pointer is cancelled", async () => {
      await I.fillInput("5")
      await I.blurInput()
      await I.seeCommitCount(1)

      // Without a pointercancel handler the interval keeps climbing on its own.
      await I.pressIncThenCancelPointer()
      await I.seeCommitCount(2)
      const settled = await I.getInputValue()
      await I.wait(600)
      await I.seeInputHasValue(settled)
    })

    // Touch takes its own PRESS_UP branch, so the mouse tests above say nothing about it.
    test("should step and commit once when a touch taps a stepper", async () => {
      await I.fillInput("5")
      await I.blurInput()
      await I.seeCommitCount(1)

      await I.pressIncWithTouch()
      await I.releaseIncWithTouch()
      await I.seeInputHasValue("6")
      await I.seeCommitCount(2)
      await I.seeCommitReason("increment-trigger")
    })

    test("should not step when a touch on a stepper turns into a scroll", async () => {
      await I.fillInput("5")
      await I.blurInput()
      await I.seeCommitCount(1)

      await I.pressIncWithTouch()
      await I.cancelIncTouch()
      await I.seeInputHasValue("5")
      await I.seeCommitCount(1)
    })

    test("should suppress the context menu only while a stepper is held", async () => {
      await I.dontSeeContextMenuIsSuppressed()

      await I.pressIncWithTouch()
      await I.seeContextMenuIsSuppressed()

      await I.cancelIncTouch()
      await I.dontSeeContextMenuIsSuppressed()
    })

    test("should report focus and blur as they happen", async () => {
      await I.focusInput()
      await I.seeFocusReports("focus")

      await I.blurInput()
      await I.seeFocusReports("focus,blur")
    })

    test("should report focus once when a stepper is pressed", async () => {
      await I.clickInc()
      await I.seeFocusReports("focus")
    })

    test("should not report focus when focusInputOnChange is off", async () => {
      await I.toggleFocusInputOnChange()
      await I.clickInc()
      await I.seeFocusReports("-")
    })

    test("should report the offending value when it goes out of range", async () => {
      await I.focusInput()
      await I.fillInput("5000")

      // max is 1000, so this reports as soon as the value crosses it
      await I.seeInvalidCount(1)
      await I.seeInvalidReport("range-overflow:5000")
    })

    test("should not report again when clamping brings the value back in range", async () => {
      await I.focusInput()
      await I.fillInput("5000")
      await I.seeInvalidCount(1)

      // blur clamps to 1000, which is valid, so nothing further is reported
      await I.blurInput()
      await I.seeInputHasValue("1000")
      await I.seeInvalidCount(1)
      await I.seeInvalidReport("range-overflow:5000")
    })

    test("should report once when an out-of-range value is left unclamped", async () => {
      await I.toggleAllowOutOfRange()

      await I.focusInput()
      await I.fillInput("5000")
      await I.seeInvalidCount(1)

      // without clamping the value stays out of range, but it is the same violation
      await I.blurInput()
      await I.seeInputHasValue("5000")
      await I.seeInvalidCount(1)
    })

    test("should not report a blur when Enter is pressed", async () => {
      await I.focusInput()
      await I.fillInput("5")
      await I.seeFocusReports("focus")

      await I.pressKey("Enter")
      await I.seeInputIsFocused()
      // the input never lost focus, so no blur should have been reported
      await I.seeFocusReports("focus")
    })

    test("should commit a programmatic value change", async () => {
      await I.fillInput("5")
      await I.blurInput()
      await I.seeCommitCount(1)

      await I.clickApiSetValue()
      await I.seeCommitCount(2)
    })

    test("should commit the new value, not the previous one", async () => {
      await I.fillInput("5")
      await I.blurInput()
      await I.seeCommitValue("5")

      await I.focusInput()
      await I.pressKey("ArrowUp")
      await I.seeCommitValue("6")

      await I.clickInc()
      await I.seeCommitValue("7")
    })

    test("should not commit when focus leaves without a change", async () => {
      await I.focusInput()
      await I.blurInput()
      await I.seeCommitCount(0)

      await I.fillInput("5")
      await I.blurInput()
      await I.seeCommitCount(1)

      // the value is still 5, so there is nothing new to commit
      await I.focusInput()
      await I.blurInput()
      await I.seeCommitCount(1)
    })

    test("should not commit a step that is blocked at the max", async () => {
      await I.focusInput()
      await I.pressKey("End")
      await I.seeInputHasValue("1000")
      await I.seeCommitCount(1)

      // max is 1000, so these keys change nothing
      await I.pressKey("ArrowUp")
      await I.pressKey("End")
      await I.pressKey("PageUp")
      await I.blurInput()
      await I.seeCommitCount(1)
    })

    test("should commit a clamped value only when it differs from the last commit", async () => {
      await I.fillInput("1000")
      await I.blurInput()
      await I.seeCommitCount(1)

      // 5000 clamps back to 1000, which was already committed
      await I.fillInput("5000")
      await I.blurInput()
      await I.seeInputHasValue("1000")
      await I.seeCommitCount(1)
    })

    test("should commit once per settled interaction", async () => {
      await I.fillInput("5")
      await I.blurInput()
      await I.seeCommitCount(1)
      await I.seeCommitReason("input-blur")

      // a scrub streams many steps but settles once, on release
      await I.scrubRelease()
      await I.seeCommitCount(2)
      await I.seeCommitReason("scrub")

      await I.clickInc()
      await I.seeCommitCount(3)
      await I.seeCommitReason("increment-trigger")
    })
  })

  test.describe("committing", () => {
    test("should clamp an out-of-range value on Enter", async () => {
      await I.focusInput()
      await I.type("500")
      await I.pressKey("Enter")
      await I.seeInputHasValue("100")
      await I.seeInputIsFocused()
    })

    test("should keep an out-of-range value when allowed", async () => {
      await I.controls.bool("allowOutOfRange")
      await I.type("500")
      await I.pressKey("Enter")
      await I.seeInputHasValue("500")
      await I.blurInput()
      await I.seeInputHasValue("500")
      await I.seeInputIsInvalid()
    })

    test("should not step past the max when out-of-range values are allowed", async () => {
      await I.controls.bool("allowOutOfRange")
      await I.fillInput("100")
      await I.pressKey("ArrowUp")
      await I.seeInputHasValue("100")
      await expect(I.page.getByTestId("inc-button")).toBeDisabled()
    })

    test("should step back into range from an out-of-range value", async () => {
      await I.controls.bool("allowOutOfRange")
      await I.fillInput("500")
      await I.clickDec()
      await I.seeInputHasValue("100")
    })

    test("should start from the min when stepping an empty field", async () => {
      await I.fillInput("")
      await I.pressKey("ArrowUp")
      await I.seeInputHasValue("0")
    })
  })

  test.describe("typing", () => {
    test("should keep a partial number while typing", async () => {
      await I.fillInput("1.")
      await I.seeInputHasValue("1.")
      await I.seeNumber("1")
      await I.typeSequentially("50")
      await I.seeInputHasValue("1.50")
      await I.seeNumber("1.5")
      await I.blurInput()
      await I.seeInputHasValue("1.5")
    })

    test("should keep the last number while only a minus is typed", async () => {
      await I.allowNegatives()
      await I.fillInput("5")
      await I.selectInput()
      await I.insertText("-")
      await I.seeInputHasValue("-")
      await I.seeNumber("5")
      await I.blurInput()
      await I.seeInputHasValue("5")
    })

    test("should empty the value when the text is cleared", async () => {
      await I.fillInput("5")
      await I.fillInput("")
      await I.seeNumber("")
    })

    test("should read Persian digits", async () => {
      await I.fillInput("")
      await I.insertText("۳۴")
      await I.seeNumber("34")
    })

    test("should read full-width digits", async () => {
      await I.fillInput("")
      await I.insertText("１２")
      await I.seeNumber("12")
    })

    test("should read a full-width decimal point and thousands separator", async () => {
      await I.fillInput("")
      await I.insertText("３．５")
      await I.seeNumber("3.5")

      await I.fillInput("")
      await I.insertText("１，２３４")
      await I.seeNumber("1234")
    })

    test("should read a Unicode minus", async () => {
      await I.allowNegatives()
      await I.fillInput("")
      await I.insertText("−5")
      await I.seeNumber("-5")
    })

    test("should not accept a minus when the min is 0 or more", async () => {
      await I.fillInput("")
      await I.insertText("-")
      await I.seeInputHasValue("")
    })

    test("should accept a minus when out-of-range values are allowed", async () => {
      await I.controls.bool("allowOutOfRange")
      await I.fillInput("")
      await I.insertText("-5")
      await I.seeInputHasValue("-5")
    })
  })

  test.describe("snapOnStep", () => {
    test.beforeEach(async () => {
      await I.controls.bool("snapOnStep")
    })

    test("should step to the next step, not past it", async () => {
      await I.fillInput("5.5")
      await I.pressKey("ArrowUp")
      await I.seeInputHasValue("6")

      await I.fillInput("5.5")
      await I.pressKey("ArrowDown")
      await I.seeInputHasValue("5")
    })

    test("should keep stepping by whole steps once on the grid", async () => {
      await I.fillInput("6")
      await I.pressKey("ArrowUp")
      await I.seeInputHasValue("7")
      await I.pressKey("ArrowDown")
      await I.pressKey("ArrowDown")
      await I.seeInputHasValue("5")
    })

    test("should reach a max that is not on a step", async () => {
      await I.controls.num("max", "9.5")
      await I.fillInput("9")
      await I.pressKey("ArrowUp")
      await I.seeInputHasValue("9.5")
    })

    test("should reach a min that is not on a step", async () => {
      await I.controls.num("min", "0.5")
      await I.fillInput("1")
      await I.pressKey("ArrowDown")
      await I.seeInputHasValue("0.5")
    })
  })

  test.describe("wheel", () => {
    test.beforeEach(async () => {
      await I.controls.bool("allowMouseWheel")
      await I.fillInput("5")
    })

    test("should step on a vertical scroll", async () => {
      await I.wheelInput(-100)
      await I.seeInputHasValue("6")
    })

    test("should step by the large step with shift", async () => {
      await I.wheelInput(-100, { shift: true })
      await I.seeInputHasValue("15")
    })

    test("should step by the large step when the browser turns shift + wheel sideways", async () => {
      await I.wheelInput(0, { shift: true, deltaX: -100 })
      await I.seeInputHasValue("15")
    })

    test("should let the page scroll sideways", async () => {
      await I.wheelInput(0, { deltaX: 100 })
      await I.seeInputHasValue("5")
      await I.seeHorizontalScrollIsNotBlocked()
    })

    test("should ignore a pinch-zoom", async () => {
      await I.wheelInput(-100, { ctrl: true })
      await I.seeInputHasValue("5")
    })

    test("should not step a read-only field", async () => {
      await I.controls.bool("readOnly")
      await I.wheelInput(-100)
      await I.seeInputHasValue("5")
    })
  })

  test("should keep scrubbing when the pixel sensitivity is 0", async () => {
    await I.goto("/number-input/scrubber")
    await I.controls.num("scrubberPixelSensitivity", "0")
    await I.fillInput("5")
    await I.blurInput()
    await I.scrubBy(20)
    // a broken sensitivity stops after the first step, at 6
    const value = Number(await I.getInputValue())
    expect(value).toBeGreaterThan(10)
  })

  test("should not scrub a read-only field", async () => {
    await I.goto("/number-input/scrubber")
    await I.fillInput("5")
    await I.blurInput()
    await I.controls.bool("readOnly")
    await I.scrubBy(40)
    await I.seeInputHasValue("5")
  })

  test.describe("form", () => {
    test("should submit the raw number, not the formatted text", async () => {
      await I.controls.select("formatOptions.style", "currency")
      await I.fillInput("42")
      await I.blurInput()
      await I.seeInputHasValue("$42.00")
      await expect(I.hiddenInput).toHaveValue("42")
      await expect(I.hiddenInput).toHaveAttribute("name", "amount")
    })

    test("should take a value the browser autofills, clamped to the range", async () => {
      await I.autofill("77")
      await I.seeInputHasValue("77")

      await I.autofill("500")
      await I.seeInputHasValue("100")
    })

    test("should move focus to the visible input when the hidden one is focused", async () => {
      await I.hiddenInput.focus()
      await I.seeInputIsFocused()
    })

    test("should not let the browser reject decimals", async () => {
      await I.fillInput("1.5")
      await I.blurInput()
      expect(await I.hiddenInput.evaluate((el: HTMLInputElement) => el.checkValidity())).toBe(true)
    })

    test("should let the browser flag an out-of-range value", async () => {
      await I.controls.bool("allowOutOfRange")
      await I.fillInput("500")
      await I.blurInput()
      expect(await I.hiddenInput.evaluate((el: HTMLInputElement) => el.validity.rangeOverflow)).toBe(true)
    })
  })
})

test.describe("number input coverage", () => {
  test.beforeEach(async ({ page }) => {
    I = new NumberInputModel(page)
    await I.goto()
  })

  test.describe("keyboard", () => {
    test("should leave other keys to the input", async () => {
      await I.focusInput()
      await I.typeSequentially("123")
      await I.pressKey("ArrowLeft")
      await I.typeSequentially("4")
      await I.seeInputHasValue("1243")
    })

    test("should step by 0.1 without float noise", async () => {
      await I.controls.num("step", "0.1")
      await I.fillInput("0.1")
      await I.pressKey("ArrowUp")
      await I.seeInputHasValue("0.2")
      await I.pressKey("ArrowUp")
      await I.seeInputHasValue("0.3")
      await I.pressKey("ArrowDown", 3)
      await I.seeInputHasValue("0")
    })

    test("should start from the max when the range is below 0", async () => {
      await I.controls.num("min", "-10")
      await I.controls.num("max", "-5")
      await I.focusInput()
      await I.pressKey("ArrowUp")
      await I.seeInputHasValue("-5")
    })

    test("should start from the min when the range is above 0", async () => {
      await I.controls.num("min", "5")
      await I.focusInput()
      await I.pressKey("ArrowDown")
      await I.seeInputHasValue("5")
    })
  })

  test.describe("read-only", () => {
    test.beforeEach(async () => {
      await I.fillInput("5")
      await I.controls.bool("readOnly")
    })

    test("should mark the input read-only and disable the steppers", async () => {
      await I.seeInputIsReadOnly()
      await I.seeSteppersAreDisabled()
    })

    test("should not step with the keyboard", async () => {
      await I.focusInput()
      await I.pressKey("ArrowUp")
      await I.pressKey("End")
      await I.seeInputHasValue("5")
    })
  })

  test.describe("disabled", () => {
    test("should disable the input and the steppers", async () => {
      await I.fillInput("5")
      await I.controls.bool("disabled")
      await I.seeInputIsDisabled()
      await I.seeSteppersAreDisabled()
      await I.activateInc()
      await I.seeInputHasValue("5")
    })
  })

  test.describe("steppers", () => {
    test("should point the steppers at the input", async () => {
      await I.seeSteppersControlTheInput()
    })

    test("should disable a stepper as soon as a typed value reaches its bound", async () => {
      await I.type("100")
      // still focused, so this is before any blur
      await I.seeIncIsDisabled()
      await I.seeDecIsDisabled(false)

      await I.fillInput("0")
      await I.seeDecIsDisabled()
      await I.seeIncIsDisabled(false)
    })

    test("should ignore a right-click", async () => {
      await I.fillInput("5")
      await I.rightClickInc()
      await I.seeInputHasValue("5")
    })

    test("should spin from an empty field", async () => {
      await I.holdInc(700)
      const value = Number(await I.getInputValue())
      expect(value).toBeGreaterThan(1)
    })

    test("should stop spinning at the max", async () => {
      await I.fillInput("97")
      await I.holdInc(1000)
      await I.seeInputHasValue("100")
    })
  })

  test.describe("typing", () => {
    test("should treat whitespace as empty", async () => {
      await I.fillInput("5")
      await I.fillInput("   ")
      await I.seeNumber("")
    })

    test("should read a thousands separator", async () => {
      await I.controls.num("max", "10000")
      await I.fillInput("1,234")
      await I.seeNumber("1234")
    })

    test("should read Arabic digits", async () => {
      await I.fillInput("")
      await I.insertText("٣٤")
      await I.seeNumber("34")
    })

    test("should read a comma as the decimal point in German", async () => {
      await I.controls.select("locale", "de-DE")
      await I.fillInput("1,5")
      await I.seeNumber("1.5")
      await I.blurInput()
      await I.seeInputHasValue("1,5")
    })
  })

  test.describe("formatting", () => {
    test("should step a currency value and keep its format", async () => {
      await I.controls.select("formatOptions.style", "currency")
      await I.fillInput("5")
      await I.blurInput()
      await I.seeInputHasValue("$5.00")
      await I.focusInput()
      await I.pressKey("ArrowUp")
      await I.seeInputHasValue("$6.00")
      await I.seeNumber("6")
    })

    test("should reformat when the locale changes", async () => {
      await I.fillInput("1.5")
      await I.blurInput()
      await I.controls.select("locale", "de-DE")
      await I.seeInputHasValue("1,5")
      await I.seeNumber("1.5")
    })

    test("should read a percent as a fraction", async () => {
      await I.controls.select("formatOptions.style", "percent")
      await I.controls.num("max", "1")
      await I.fillInput("50%")
      await I.blurInput()
      await I.seeInputHasValue("50%")
      await I.seeNumber("0.5")
    })

    test("should not accept a decimal point when no fraction digits are allowed", async () => {
      await I.controls.num("formatOptions.maximumFractionDigits", "0")
      await I.focusInput()
      await I.typeSequentially("4.6")
      await I.seeInputHasValue("46")
    })
  })

  test.describe("wheel", () => {
    test("should not step by default", async () => {
      await I.fillInput("5")
      await I.wheelInput(-100)
      await I.seeInputHasValue("5")
    })

    test("should not step when the input isn't focused", async () => {
      await I.controls.bool("allowMouseWheel")
      await I.fillInput("5")
      await I.blurInput()
      await I.page.mouse.move(0, 0)
      const box = await I.page.getByTestId("input").boundingBox()
      await I.page.mouse.move(box!.x + 20, box!.y + box!.height / 2)
      await I.page.mouse.wheel(0, -100)
      await I.wait(100)
      await I.seeInputHasValue("5")
    })
  })

  test.describe("scrubbing", () => {
    test("should scrub up when dragging up in vertical mode", async () => {
      await I.goto("/number-input/scrubber")
      await I.controls.select("scrubberDirection", "vertical")
      await I.type("50")
      await I.scrubVerticallyBy(-20)
      await I.seeInputValueIsApprox(60)
    })
  })

  test.describe("form", () => {
    test("should clear the submitted value when autofill clears it", async () => {
      await I.autofill("77")
      await I.seeNumber("77")
      await I.autofill("")
      await I.seeInputHasValue("")
      await I.seeNumber("")
    })

    test("should mirror required, disabled and range on the hidden input", async () => {
      await I.controls.num("min", "2")
      await I.controls.bool("disabled")
      await expect(I.hiddenInput).toHaveAttribute("min", "2")
      await expect(I.hiddenInput).toHaveAttribute("max", "100")
      await expect(I.hiddenInput).toBeDisabled()
    })
  })
})

test.describe("number input (controlled)", () => {
  test.beforeEach(async ({ page }) => {
    I = new NumberInputModel(page)
    await I.goto("/number-input/controlled")
  })

  test("should show a value set by the parent", async () => {
    await I.clickTestId("set-simple")
    await I.seeInputHasValue("50.25")
    await I.clickTestId("set-zero")
    await I.seeInputHasValue("0")
  })

  test("should empty the input when the parent sets null", async () => {
    await I.clickTestId("set-simple")
    await I.clickTestId("clear-value")
    await I.seeInputHasValue("")
  })

  test("should round a parent value to the format's precision", async () => {
    await I.clickTestId("precision-2")
    await I.clickTestId("set-decimal")
    await I.seeInputHasValue("123.46")
  })

  test("should reformat when the parent changes formatOptions", async () => {
    await I.fillInput("5")
    await I.blurInput()
    await I.clickTestId("currency-format")
    await I.seeInputHasValue("$5.00")
  })

  test("should spin to the max and commit once on release", async () => {
    await I.fillInput("998")
    await I.blurInput()
    await I.seeCommitCount(1)
    await I.holdInc(1000)
    await I.seeInputHasValue("1000")
    await I.seeCommitCount(2)
    await I.seeCommitValue("1000")
  })
})

test.describe("number input on iPhone", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "platform", { get: () => "iPhone" })
      Object.defineProperty(navigator, "userAgentData", { get: () => undefined })
    })
    I = new NumberInputModel(page)
    await I.goto()
  })

  test("should skip the role description so VoiceOver announces the required state", async () => {
    await I.seeRoleDescription(null)
  })

  test("should show the decimal keyboard when the value can't be negative", async () => {
    await I.seeInputMode("decimal")
  })

  test("should show a keyboard with a minus key when negatives are allowed", async () => {
    await I.allowNegatives()
    await I.seeInputMode("text")
  })
})
