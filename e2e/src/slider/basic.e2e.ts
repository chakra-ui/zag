import { SliderModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: SliderModel

test.describe("slider", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/basic")
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("should have a disabled hidden input when disabled", async ({ controls }) => {
    await I.dontSeeIsDisabled()

    await controls.bool("disabled")
    await I.seeIsDisabled()
  })

  test("should keep the hidden input enabled when read-only", async ({ controls }) => {
    await controls.bool("readOnly")
    await I.dontSeeIsDisabled()
  })

  test("should mark the thumb invalid", async ({ page, controls }) => {
    const thumb = page.locator("[data-slider-thumb]")
    await expect(thumb).not.toHaveAttribute("data-invalid")
    await expect(thumb).not.toHaveAttribute("aria-invalid")
    await controls.bool("invalid")
    await expect(thumb).toHaveAttribute("data-invalid", "")
    await expect(thumb).toHaveAttribute("aria-invalid", "true")
  })

  test("should mark the thumb read-only", async ({ controls }) => {
    await controls.bool("readOnly")
    await I.seeThumbIsReadOnly(0)
  })

  test("[keyboard] should work with arrow left/right keys", async () => {
    await I.focusThumb()

    await I.pressKey("ArrowRight")
    await I.seeValueText("1")

    await I.pressKey("ArrowRight")
    await I.seeValueText("2")
  })

  test("[keyboard] should work with home/end keys", async () => {
    await I.focusThumb()
    await I.pressKey("ArrowRight", 2)

    await I.pressKey("Home")
    await I.seeValueText("0")

    await I.pressKey("End")
    await I.seeValueText("100")
  })

  test("[keyboard] should work with shift key", async () => {
    await I.focusThumb()

    await I.pressKey("Shift+ArrowRight")
    await I.seeValueText("10")

    await I.pressKey("Shift+ArrowLeft")
    await I.seeValueText("0")
  })

  test("[keyboard] should work with page up/down keys", async () => {
    await I.focusThumb()

    await I.pressKey("PageUp")
    await I.seeValueText("10")

    await I.pressKey("PageDown")
    await I.seeValueText("0")
  })

  test("[keyboard] should stay on the step grid regardless of modifier keys", async () => {
    await I.focusThumb()

    // meta/ctrl/alt + arrow should move by `step`, never a fraction of it
    await I.pressKey("Meta+ArrowRight")
    await I.seeValueText("1")

    await I.pressKey("Control+ArrowRight")
    await I.seeValueText("2")

    await I.pressKey("Alt+ArrowRight")
    await I.seeValueText("3")

    await I.pressKey("Alt+ArrowLeft")
    await I.seeValueText("2")
  })

  test("[keyboard] should stay at max when stepping past it with a decimal step", async ({ controls }) => {
    await controls.num("max", "0.3")
    await controls.num("step", "0.1")
    await I.focusThumb()

    await I.pressKey("End")
    await I.seeValueText("0.3")

    await I.pressKey("ArrowRight")
    await I.seeValueText("0.3")

    await I.pressKey("PageUp")
    await I.seeValueText("0.3")
  })

  test("[keyboard] should respect a custom largeStep", async ({ controls }) => {
    await controls.num("largeStep", "5")
    await I.focusThumb()

    await I.pressKey("Shift+ArrowRight")
    await I.seeValueText("5")

    await I.pressKey("PageUp")
    await I.seeValueText("10")

    await I.pressKey("PageDown")
    await I.seeValueText("5")
  })

  test("[pointer] should set value on click track", async () => {
    await I.clickControl({ percent: 80 })
    await I.seeThumbIsFocused()
    await I.seeValueText("80")
  })

  test("[pointer] should set the value on drag", async () => {
    await I.pressPointerAt({ percent: 80 })
    await I.seeValueText("80")
    await I.movePointerTo({ percent: 90 })
    await I.releasePointer()
    await I.seeValueText("90")
  })

  test("should clamp the value when max drops below it", async ({ controls }) => {
    await I.clickControl({ percent: 80 })
    await I.seeValueText("80")

    await controls.num("max", "40")

    await I.seeValueText("40")
  })

  test("[pointer] should respect a lower max before the drag ends", async ({ controls }) => {
    await I.pressPointerAt({ percent: 80 })
    await I.movePointerTo({ percent: 90 })
    await I.seeValueText("90")

    await controls.num("max", "40")
    await I.releasePointer()

    await I.seeValueText("40")
  })

  test("[pointer] should respect a higher min before the drag ends", async ({ controls }) => {
    await I.pressPointerAt({ percent: 20 })
    await I.movePointerTo({ percent: 10 })
    await I.seeValueText("10")

    await controls.num("min", "60")
    await I.releasePointer()

    await I.seeValueText("60")
  })

  test("[origin] 'start' (default): fills from the left edge up to the value", async () => {
    await I.clickControl({ percent: 75 })
    await I.seeValueText("75")
    await I.seeRangeInsetPercent({ start: 0, end: 25 })
  })

  test("[origin] 'end': fills from the value up to the right edge", async ({ controls }) => {
    await controls.select("origin", "end")
    await I.clickControl({ percent: 25 })
    await I.seeValueText("25")
    await I.seeRangeInsetPercent({ start: 25, end: 0 })
  })

  test("[origin] 'center': fills toward whichever side the value is on", async ({ controls }) => {
    await controls.select("origin", "center")

    await I.clickControl({ percent: 30 })
    await I.seeValueText("30")
    await I.seeRangeInsetPercent({ start: 30, end: 50 })

    await I.clickControl({ percent: 70 })
    await I.seeValueText("70")
    await I.seeRangeInsetPercent({ start: 50, end: 30 })
  })

  test("[origin] 'center' composes correctly with rtl", async ({ controls }) => {
    // dir is deliberately exercised with Home/End (not pointer/arrow clicks), since RTL
    // also reverses which physical side a click or arrow key maps to -- unrelated to origin
    await controls.select("origin", "center")
    await controls.select("dir", "rtl")
    await I.focusThumb()

    await I.pressKey("Home")
    await I.seeValueText("0")
    await I.seeRangeInsetPercent({ start: 0, end: 50 })

    await I.pressKey("End")
    await I.seeValueText("100")
    await I.seeRangeInsetPercent({ start: 50, end: 0 })
  })
})
