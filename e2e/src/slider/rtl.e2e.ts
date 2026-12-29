import { SliderModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: SliderModel

test.describe("slider / right to left", () => {
  test.beforeEach(async ({ page, controls }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/basic")
    await controls.select("dir", "rtl")
  })

  test("increases with the left arrow and decreases with the right arrow", async () => {
    await I.focusThumb()

    await I.pressKey("ArrowLeft", 2)
    await I.seeValueText("2")

    await I.pressKey("ArrowRight")
    await I.seeValueText("1")
  })

  test("starts from the right", async () => {
    await I.pressPointerAt({ percent: 20 })
    await I.seeValueText("80")

    await I.movePointerTo({ percent: 10 })
    await I.seeValueText("90")
  })
})
