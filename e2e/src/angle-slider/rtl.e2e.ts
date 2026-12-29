import { AngleSliderModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: AngleSliderModel

test.describe("angle-slider / rtl", () => {
  test.beforeEach(async ({ page }) => {
    I = new AngleSliderModel({ page })
    await page.goto("/angle-slider/rtl")
  })

  test("ArrowLeft increases the angle and ArrowRight decreases it", async () => {
    await I.focusThumb()

    await I.pressKey("ArrowLeft")
    await I.seeValue(1)

    await I.pressKey("ArrowRight")
    await I.seeValue(0)
  })

  test("angles count up counterclockwise", async () => {
    await I.clickControl({ degrees: 270 })
    await I.seeValueCloseTo({ degrees: 90, within: 5 })
  })

  test("dragging the thumb follows the pointer", async () => {
    await I.clickControl({ degrees: 315 })
    await I.seeValueCloseTo({ degrees: 45, within: 5 })

    await I.dragThumb({ degrees: 270 })
    await I.seeValueCloseTo({ degrees: 90, within: 5 })
  })

  test("the thumb follows the pointer through every move of a drag", async () => {
    await I.clickControl({ degrees: 315 })
    await I.seeValueCloseTo({ degrees: 45, within: 2 })

    await I.pressPointerAt({ degrees: 315 })
    await I.movePointerTo({ degrees: 300 })
    await I.seeValueCloseTo({ degrees: 60, within: 2 })

    await I.movePointerTo({ degrees: 285 })
    await I.seeValueCloseTo({ degrees: 75, within: 2 })

    await I.movePointerTo({ degrees: 270 })
    await I.seeValueCloseTo({ degrees: 90, within: 2 })

    await I.releasePointer()
    await I.seeValueCloseTo({ degrees: 90, within: 2 })
  })
})
