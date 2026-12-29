import { test } from "../../_test"
import { NumberInputModel } from "@zag-js/testing/playwright"

let I: NumberInputModel

test.describe("number input / keyboard", () => {
  test.beforeEach(async ({ page }) => {
    I = new NumberInputModel({ page })
    await page.goto("/number-input/basic")
  })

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
