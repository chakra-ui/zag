import { AngleSliderModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: AngleSliderModel

test.describe("angle-slider / larger step", () => {
  test.beforeEach(async ({ page }) => {
    I = new AngleSliderModel({ page })
    await page.goto("/angle-slider/larger-step")
  })

  test("arrow keys move by the step", async () => {
    await I.focusThumb()

    await I.pressKey("ArrowRight")
    await I.seeValue(45)

    await I.pressKey("ArrowRight")
    await I.seeValue(90)

    await I.pressKey("ArrowLeft")
    await I.seeValue(45)
  })

  test("[getAriaValueText] the thumb reads the compass direction", async () => {
    await I.seeThumbValueText("0°, North")

    await I.focusThumb()
    await I.pressKey("ArrowRight")
    await I.seeThumbValueText("45°, North-east")
  })

  test("End goes to the last step, which is the thumb's maximum", async () => {
    await I.seeThumbRange({ min: 0, max: 315 })

    await I.focusThumb()
    await I.pressKey("End")
    await I.seeValue(315)
  })

  test("arrow keys wrap around the top", async () => {
    await I.focusThumb()

    await I.pressKey("ArrowLeft")
    await I.seeValue(315)

    await I.pressKey("ArrowRight")
    await I.seeValue(0)
  })

  test("clicking the control snaps to the closest step", async () => {
    await I.clickControl({ degrees: 100 })
    await I.seeValue(90)
  })

  test("clicking just before the top snaps to 0", async () => {
    await I.clickControl({ degrees: 90 })
    await I.seeValue(90)

    await I.clickControl({ degrees: 350 })
    await I.seeValue(0)
  })
})
