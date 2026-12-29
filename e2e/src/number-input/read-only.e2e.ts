import { test } from "../../_test"
import { NumberInputModel } from "@zag-js/testing/playwright"

let I: NumberInputModel

test.describe("number input / read-only", () => {
  test.beforeEach(async ({ page, controls }) => {
    I = new NumberInputModel({ page })
    await page.goto("/number-input/basic")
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
