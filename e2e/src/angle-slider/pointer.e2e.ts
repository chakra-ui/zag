import { AngleSliderModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: AngleSliderModel

test.describe("angle-slider / pointer", () => {
  test.beforeEach(async ({ page }) => {
    I = new AngleSliderModel({ page })
    await page.goto("/angle-slider/basic")
  })

  test("should jump to clicked position on control", async () => {
    await I.seeValueText("0deg")

    await I.clickControl({ degrees: 90 })
    await I.seeValueCloseTo({ degrees: 90, within: 5 })
  })

  test("should maintain relative position when dragging from thumb edge", async () => {
    await I.seeValueText("0deg")

    // Grab the thumb near its edge, not its center
    await I.dragThumb({ degrees: 90, grab: { x: 0.8, y: 0.2 } })
    await I.seeValueCloseTo({ degrees: 90, within: 5 })
  })

  test("should maintain offset throughout drag operation", async () => {
    await I.clickControl({ degrees: 45 })
    await I.seeValueText("45deg")

    await I.dragThumb({ degrees: 180, grab: { x: 0.8, y: 0.2 } })
    await I.seeValueCloseTo({ degrees: 180, within: 5 })
  })

  test("the thumb follows the pointer through every move of a drag", async () => {
    await I.clickControl({ degrees: 45 })
    await I.seeValueCloseTo({ degrees: 45, within: 2 })

    await I.pressPointerAt({ degrees: 45 })
    await I.movePointerTo({ degrees: 60 })
    await I.seeValueCloseTo({ degrees: 60, within: 2 })

    await I.movePointerTo({ degrees: 75 })
    await I.seeValueCloseTo({ degrees: 75, within: 2 })

    await I.movePointerTo({ degrees: 90 })
    await I.seeValueCloseTo({ degrees: 90, within: 2 })

    await I.releasePointer()
    await I.seeValueCloseTo({ degrees: 90, within: 2 })
  })
})
