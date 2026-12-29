import { SliderModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: SliderModel

test.describe("slider / steps", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/basic")
  })

  test("moves by exactly the large step from any value", async () => {
    await I.focusThumb()
    await I.pressKey("ArrowRight")

    await I.pressKey("Shift+ArrowRight")
    await I.seeValueText("11")

    await I.pressKey("PageUp")
    await I.seeValueText("21")

    await I.pressKey("PageDown")
    await I.seeValueText("11")

    await I.pressKey("Shift+ArrowLeft")
    await I.seeValueText("1")
  })

  test("stays on the last step when a large step goes past max", async ({ controls }) => {
    await controls.num("step", "3")
    await I.focusThumb()
    await I.pressKey("End")

    await I.pressKey("Shift+ArrowRight")
    await I.seeValueText("99")

    await I.pressKey("PageUp")
    await I.seeValueText("99")
  })

  test("counts steps from min", async ({ controls }) => {
    await controls.num("min", "5")
    await controls.num("step", "10")
    await I.focusThumb()

    await I.pressKey("ArrowRight")
    await I.seeValueText("15")

    await I.pressKey("End")
    await I.seeValueText("95")

    await I.pressKey("Home")
    await I.seeValueText("5")
  })

  test("stops at min and max with arrow keys", async () => {
    await I.focusThumb()

    await I.pressKey("ArrowLeft")
    await I.seeValueText("0")

    await I.pressKey("End")
    await I.pressKey("ArrowRight")
    await I.seeValueText("100")
  })

  test("reaches a negative min", async ({ controls }) => {
    await controls.num("min", "-50")
    await I.focusThumb()

    await I.pressKey("ArrowLeft")
    await I.seeValueText("-1")

    await I.pressKey("Home")
    await I.seeValueText("-50")
  })

  test("rounds a track press to the nearest step", async ({ controls }) => {
    await controls.num("step", "10")

    await I.clickControl({ percent: 83 })
    await I.seeValueText("80")
  })
})
