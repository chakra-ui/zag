import { test } from "./_test"
import { SliderModel } from "./models/slider.model"

let I: SliderModel

test.describe("slider", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel(page)
    await I.goto()
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("should mark the thumb invalid", async () => {
    await I.dontSeeThumbIsInvalid()
    await I.controls.bool("invalid")
    await I.seeThumbIsInvalid()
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

  test("[keyboard] should stay on a step with the end key", async () => {
    await I.controls.num("step", "3")
    await I.focusThumb()

    await I.pressKey("End")
    await I.seeValueText("99")

    await I.pressKey("ArrowLeft")
    await I.seeValueText("96")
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

  test("[keyboard] should stay at max when stepping past it with a decimal step", async () => {
    await I.controls.num("max", "0.3")
    await I.controls.num("step", "0.1")
    await I.focusThumb()

    await I.pressKey("End")
    await I.seeValueText("0.3")

    await I.pressKey("ArrowRight")
    await I.seeValueText("0.3")

    await I.pressKey("PageUp")
    await I.seeValueText("0.3")
  })

  test("[keyboard] should respect a custom largeStep", async () => {
    await I.controls.num("largeStep", "5")
    await I.focusThumb()

    await I.pressKey("Shift+ArrowRight")
    await I.seeValueText("5")

    await I.pressKey("PageUp")
    await I.seeValueText("10")

    await I.pressKey("PageDown")
    await I.seeValueText("5")
  })

  test("[pointer] should set value on click track", async () => {
    await I.mousedownAt({ x: 0.8 })
    await I.seeThumbIsFocused()
    await I.seeValueText("80")
  })

  test("[pointer] should set the value on drag", async () => {
    await I.mousedownAt({ x: 0.8 })
    await I.seeValueText("80")
    await I.mousemoveTo({ x: 0.9 })
    await I.mouseup()
    await I.seeValueText("90")
  })

  test("should clamp the value when max drops below it", async () => {
    await I.mousedownAt({ x: 0.8 })
    await I.mouseup()
    await I.seeValueText("80")

    await I.controls.num("max", "40")

    await I.seeValueText("40")
  })

  test("[pointer] should respect a lower max before the drag ends", async () => {
    await I.mousedownAt({ x: 0.8 })
    await I.mousemoveTo({ x: 0.9 })
    await I.seeValueText("90")

    await I.controls.num("max", "40")
    await I.mouseup()

    await I.seeValueText("40")
  })

  test("[pointer] should respect a higher min before the drag ends", async () => {
    await I.mousedownAt({ x: 0.2 })
    await I.mousemoveTo({ x: 0.1 })
    await I.seeValueText("10")

    await I.controls.num("min", "60")
    await I.mouseup()

    await I.seeValueText("60")
  })

  test("[read-only] should mark the parts as read-only", async () => {
    await I.dontSeeIsReadOnly()

    await I.controls.bool("readOnly")
    await I.seeIsReadOnly()
  })

  test("[read-only] should keep the value on arrow keys", async () => {
    await I.controls.bool("readOnly")

    await I.focusThumb()
    await I.pressKey("ArrowRight")
    await I.seeValueText("0")
  })
})
