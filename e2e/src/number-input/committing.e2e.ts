import { test } from "../../_test"
import { NumberInputModel } from "@zag-js/testing/playwright"

let I: NumberInputModel

test.describe("number input / committing", () => {
  test.beforeEach(async ({ page }) => {
    I = new NumberInputModel({ page })
    await page.goto("/number-input/basic")
  })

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
