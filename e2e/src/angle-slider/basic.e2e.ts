import { AngleSliderModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: AngleSliderModel

test.describe("angle-slider / basic", () => {
  test.beforeEach(async ({ page }) => {
    I = new AngleSliderModel({ page })
    await page.goto("/angle-slider/basic")
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("should mark the thumb invalid", async ({ controls }) => {
    await I.dontSeeThumbIsInvalid()

    await controls.bool("invalid")
    await I.seeThumbIsInvalid()
  })

  test("should mark the value text and markers invalid", async ({ controls }) => {
    await I.dontSeeIsInvalid()

    await controls.bool("invalid")
    await I.seeIsInvalid()
  })

  test("the thumb reads its value in degrees", async () => {
    await I.seeThumbValueText("0°")

    await I.clickControl({ degrees: 90 })
    await I.seeThumbValueText("90°")
  })

  test("clicking the label focuses the thumb", async () => {
    await I.clickLabel()
    await I.seeThumbIsFocused()
  })
})
