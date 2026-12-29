import { SliderModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: SliderModel

test.describe("slider / vertical", () => {
  test.beforeEach(async ({ page, controls }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/basic")
    await controls.select("orientation", "vertical")
  })

  test("moves with the up and down arrows", async () => {
    await I.focusThumb()

    await I.pressKey("ArrowUp", 2)
    await I.seeValueText("2")

    await I.pressKey("ArrowDown")
    await I.seeValueText("1")
  })

  test("ignores the left and right arrows", async () => {
    await I.focusThumb()

    await I.pressKey("ArrowRight")
    await I.seeValueText("0")
  })

  test("starts from the bottom", async () => {
    await I.pressPointerAt({ percent: 20 })
    await I.seeValueText("20")

    await I.movePointerTo({ percent: 70 })
    await I.seeValueText("70")
  })
})
