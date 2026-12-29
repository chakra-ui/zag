import { SliderModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: SliderModel

test.describe("slider / drag past a thumb and back", () => {
  // values [20, 60]
  test.beforeEach(async ({ page }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/range")
  })

  test("[push] leaves the pushed thumb where it ended up", async ({ controls }) => {
    await controls.select("thumbCollisionBehavior", "push")
    await I.pressPointerAt({ percent: 20 })
    await I.movePointerTo({ percent: 80 })
    await I.seeValueText("80 – 80")

    await I.movePointerTo({ percent: 30 })
    await I.releasePointer()
    await I.seeValueText("30 – 80")
    await I.seeThumbIsFocused(0)
  })

  test("[swap] hands the drag over and back", async ({ controls }) => {
    await controls.select("thumbCollisionBehavior", "swap")
    await I.pressPointerAt({ percent: 20 })
    await I.movePointerTo({ percent: 80 })
    await I.seeValueText("60 – 80")

    await I.movePointerTo({ percent: 30 })
    await I.releasePointer()
    await I.seeValueText("30 – 60")
    await I.seeThumbIsFocused(0)
  })
})
