import { ScrollPickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"
import { delayFrames } from "../../_utils"

let I: ScrollPickerModel

test.describe("scroll-picker / controlled refused", () => {
  test.beforeEach(async ({ page }) => {
    I = new ScrollPickerModel({ page, label: "Framework" })
    await page.goto("/scroll-picker/controlled-refused")
  })

  test("a refused key press scrolls back to the kept item", async () => {
    await I.focusViewport()
    await I.pressKey("ArrowDown")

    await I.seeIsAtRest()
    await I.seeItemIsCentered("Vue")
    await I.seeValueText("Vue")
  })

  test("a refused scroll goes back to the kept item", async () => {
    await I.wheelViewport({ deltaY: 36 })

    await I.seeIsAtRest()
    await I.seeItemIsCentered("Vue")
    await I.seeValueText("Vue")
  })

  test("late frames: a pick right after a refused one stays centered", async ({ page }) => {
    await delayFrames(page, 300)

    await I.focusViewport()
    await I.pressKey("ArrowDown")
    await I.clickItem("Solid")

    await I.seeIsAtRest()
    await I.seeItemIsCentered("Solid")
    await I.seeValueText("Solid")
  })

  test("an accepted item stays centered", async () => {
    await I.clickItem("Solid")

    await I.seeIsAtRest()
    await I.seeItemIsCentered("Solid")
    await I.seeValueText("Solid")
  })
})
