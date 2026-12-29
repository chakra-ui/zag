import { SliderModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: SliderModel

test.describe("slider / pointer", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/basic")
  })

  test("stops at max when dragged past the end", async () => {
    await I.pressPointerAt({ percent: 50 })
    await I.movePointerTo({ percent: 120 })
    await I.seeValueText("100")
  })

  test("keeps dragging when the pointer leaves the track", async () => {
    await I.pressPointerAt({ percent: 50 })
    await I.movePointerTo({ percent: 70, offset: { y: 150 } })
    await I.seeValueText("70")
  })

  test("stops following the pointer after release", async () => {
    await I.clickControl({ percent: 50 })
    await I.movePointerTo({ percent: 90 })
    await I.seeValueText("50")
  })

  test("doesn't move the thumb when it is grabbed off center", async () => {
    await I.clickControl({ percent: 50 })

    await I.pressPointerAt({ percent: 50, offset: { x: 6 } })
    await I.seeThumbIsFocused()
    await I.releasePointer()
    await I.seeValueText("50")
  })

  test("reaches both ends when the thumb is grabbed off center", async () => {
    await I.clickControl({ percent: 50 })

    await I.pressPointerAt({ percent: 50, offset: { x: 6 } })
    await I.movePointerTo({ percent: 120 })
    await I.releasePointer()
    await I.seeValueText("100")

    await I.pressPointerAt({ percent: 100, offset: { x: -6 } })
    await I.movePointerTo({ percent: -20 })
    await I.releasePointer()
    await I.seeValueText("0")
  })

  test("a track press focuses the thumb without a focus ring", async () => {
    await I.clickControl({ percent: 80 })
    await I.dontSeeThumbFocusRing()
  })

  test("marks the thumb as dragging until release", async () => {
    await I.pressPointerAt({ percent: 50 })
    await I.movePointerTo({ percent: 70 })
    await I.seeThumbIsDragging()

    await I.releasePointer()
    await I.dontSeeThumbIsDragging()
  })

  test("clicking the label focuses the thumb", async () => {
    await I.clickLabel()
    await I.seeThumbIsFocused()
  })

  test("ignores a right click on the track", async () => {
    await I.rightClickControl({ percent: 80 })
    await I.seeValueText("0")
  })
})
