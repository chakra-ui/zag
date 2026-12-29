import { AngleSliderModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: AngleSliderModel

test.describe("angle-slider / disabled and read-only", () => {
  test.beforeEach(async ({ page }) => {
    I = new AngleSliderModel({ page })
    await page.goto("/angle-slider/basic")
  })

  test("should have a disabled hidden input when disabled", async ({ controls }) => {
    await I.dontSeeIsDisabled()

    await controls.bool("disabled")
    await I.seeIsDisabled()
  })

  test("should keep the hidden input enabled when read-only", async ({ controls }) => {
    await controls.bool("readOnly")
    await I.dontSeeIsDisabled()
  })

  test("should mark the thumb disabled", async ({ controls }) => {
    await I.dontSeeThumbIsDisabled()

    await controls.bool("disabled")
    await I.seeThumbIsDisabled()
  })

  test("should mark the thumb read-only", async ({ controls }) => {
    await I.dontSeeThumbIsReadOnly()

    await controls.bool("readOnly")
    await I.seeThumbIsReadOnly()
  })

  test("clicking the control does nothing when disabled", async ({ controls }) => {
    await controls.bool("disabled")

    await I.clickControl({ degrees: 90 })
    await I.seeValue(0)
  })

  test("clicking the control does nothing when read-only", async ({ controls }) => {
    await controls.bool("readOnly")

    await I.clickControl({ degrees: 90 })
    await I.seeValue(0)
  })

  test("a read-only thumb takes focus but ignores keys", async ({ controls }) => {
    await controls.bool("readOnly")

    await I.focusThumb()
    await I.seeThumbIsFocused()

    await I.pressKey("ArrowUp")
    await I.seeValue(0)
  })
})
