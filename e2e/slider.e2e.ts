import { expect, test } from "./_test"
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

  test("should have a disabled hidden input when disabled", async () => {
    const input = I.page.locator("input[hidden]").first()
    await expect(input).toHaveJSProperty("disabled", false)

    await I.controls.bool("disabled")
    // toBeDisabled would also pass through the aria-disabled thumb, the property is the native rule
    await expect(input).toHaveJSProperty("disabled", true)
  })

  test("should keep the hidden input enabled when read-only", async () => {
    await I.controls.bool("readOnly")
    await expect(I.page.locator("input[hidden]").first()).toHaveJSProperty("disabled", false)
  })

  test("should mark the thumb read-only", async () => {
    await I.controls.bool("readOnly")
    await expect(I.getThumb(0)).toHaveAttribute("aria-readonly", "true")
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

  test("[origin] 'start' (default): fills from the left edge up to the value", async () => {
    await I.mousedownAt({ x: 0.75 })
    await I.seeValueText("75")
    await I.seeFillPercent({ start: 0, end: 25 })
  })

  test("[origin] 'end': fills from the value up to the right edge", async () => {
    await I.controls.select("origin", "end")
    await I.mousedownAt({ x: 0.25 })
    await I.seeValueText("25")
    await I.seeFillPercent({ start: 25, end: 0 })
  })

  test("[origin] 'center': fills toward whichever side the value is on", async () => {
    await I.controls.select("origin", "center")

    await I.mousedownAt({ x: 0.3 })
    await I.seeValueText("30")
    await I.seeFillPercent({ start: 30, end: 50 })
    await I.mouseup()

    await I.mousedownAt({ x: 0.7 })
    await I.seeValueText("70")
    await I.seeFillPercent({ start: 50, end: 30 })
  })

  test("[origin] 'center' composes correctly with rtl", async () => {
    // dir is deliberately exercised with Home/End (not pointer/arrow clicks), since RTL
    // also reverses which physical side a click or arrow key maps to -- unrelated to origin
    await I.controls.select("origin", "center")
    await I.controls.select("dir", "rtl")
    await I.focusThumb()

    await I.pressKey("Home")
    await I.seeValueText("0")
    await I.seeFillPercent({ start: 0, end: 50 })

    await I.pressKey("End")
    await I.seeValueText("100")
    await I.seeFillPercent({ start: 50, end: 0 })
  })
})

test.describe("slider / off-grid max", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel(page)
    await I.goto()
    await I.clickControls()
    await I.controls.num("step", "3")
  })

  test("End and Home land on the step grid", async () => {
    await I.focusThumb()
    await I.pressKey("End")
    await I.seeThumbValue(0, 99)
    await I.pressKey("ArrowLeft")
    await I.seeThumbValue(0, 96)
    await I.pressKey("Home")
    await I.seeThumbValue(0, 0)
  })
})

test.describe("slider / disabled thumb", () => {
  // values [20, 50, 80]; the middle thumb is disabled
  test.beforeEach(async ({ page }) => {
    I = new SliderModel(page)
    await I.goto("/slider/disabled-thumb")
  })

  test("marks the thumb and its hidden input as disabled", async () => {
    await expect(I.getThumb(1)).toHaveAttribute("data-disabled", "")
    await expect(I.getThumb(1)).toHaveAttribute("aria-disabled", "true")
    await expect(I.getThumb(1).locator("input")).toBeDisabled()
    await expect(I.getThumb(0).locator("input")).toBeEnabled()
  })

  test("[keyboard] skips the disabled thumb in the tab order", async () => {
    await I.focusThumb(0)
    await I.pressKey("Tab")
    await I.seeThumbIsFocused(2)
  })

  test("[keyboard] other thumbs stop at the disabled thumb", async () => {
    await I.focusThumb(0)
    await I.pressKey("PageUp", 5)
    await I.seeValueText("50 – 50 – 80")
  })

  test("[pointer] dragging the disabled thumb does nothing", async () => {
    await I.mousedownAt({ x: 0.5 })
    await I.mousemoveTo({ x: 0.9 })
    await I.mouseup()
    await I.seeValueText("20 – 50 – 80")
  })

  test("[pointer] pressing the track moves the closest enabled thumb", async () => {
    await I.mousedownAt({ x: 0.7 })
    await I.mouseup()
    await I.seeValueText("20 – 50 – 70")
    await I.seeThumbIsFocused(2)
  })

  test("[push] pushing stops at the disabled thumb", async () => {
    await I.controls.select("thumbCollisionBehavior", "push")
    await I.mousedownAt({ x: 0.8 })
    await I.mousemoveTo({ x: 0.1 })
    await I.mouseup()
    await I.seeValueText("20 – 50 – 50")
  })

  test("[swap] doesn't swap with the disabled thumb", async () => {
    await I.controls.select("thumbCollisionBehavior", "swap")
    await I.mousedownAt({ x: 0.2 })
    await I.mousemoveTo({ x: 0.9 })
    await I.mouseup()
    await I.seeValueText("50 – 50 – 80")
  })
})

test.describe("slider / stacked thumbs", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel(page)
    await I.goto("/slider/range")
  })

  // End moves the lower thumb up to the upper one, so both sit at 60
  const stackAtUpper = async () => {
    await I.focusThumb(0)
    await I.pressKey("End")
    await I.seeThumbValue(0, 60)
    await I.seeThumbValue(1, 60)
  }

  test("[pointer] clicking below the stack moves the lower thumb", async () => {
    await stackAtUpper()

    await I.mousedownAt({ x: 0.3 })
    await I.page.mouse.up()

    await I.seeThumbValue(1, 60)
    expect(await I.getThumbValue(0)).toBeLessThan(60)
  })

  test("[pointer] clicking above the stack moves the upper thumb", async () => {
    await stackAtUpper()

    await I.mousedownAt({ x: 0.9 })
    await I.page.mouse.up()

    await I.seeThumbValue(0, 60)
    expect(await I.getThumbValue(1)).toBeGreaterThan(60)
  })

  test("[pointer] dragging down out of the stack moves the lower thumb", async () => {
    await stackAtUpper()

    await I.dragThumbTo(1, { x: 0.3 })

    await I.seeThumbValue(1, 60)
    expect(await I.getThumbValue(0)).toBeLessThan(60)
    await I.seeThumbIsFocused(0)
  })
})

test.describe("slider / log scale", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel(page)
    await I.goto("/slider/log-scale")
  })

  test("places the value along the scale", async () => {
    await I.seeThumbValue(0, 440)
    // 440 Hz sits at 44.75% of a 20 Hz – 20 kHz log track
    await I.seeFillPercent({ start: 0, end: 55.25 })
  })

  test("a press at the middle of the track picks the geometric middle", async () => {
    await I.mousedownAt({ x: 0.5 })
    await I.page.mouse.up()
    await I.seeThumbValue(0, 632)
  })

  test("arrow keys move 1% of the track and page keys 10%", async () => {
    await I.focusThumb()
    await I.pressKey("ArrowRight")
    await I.seeThumbValue(0, 471)
    await I.pressKey("ArrowLeft")
    await I.seeThumbValue(0, 440)
    await I.pressKey("PageUp")
    await I.seeThumbValue(0, 878)
  })

  test("Home and End reach the ends", async () => {
    await I.focusThumb()
    await I.pressKey("End")
    await I.seeThumbValue(0, 20000)
    await I.pressKey("Home")
    await I.seeThumbValue(0, 20)
  })
})
