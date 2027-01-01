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

test.describe("slider / steps", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel(page)
    await I.goto()
  })

  test("should move by exactly the large step from any value", async () => {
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

  test("should stay on the last step when a large step goes past max", async () => {
    await I.controls.num("step", "3")
    await I.focusThumb()
    await I.pressKey("End")

    await I.pressKey("Shift+ArrowRight")
    await I.seeValueText("99")

    await I.pressKey("PageUp")
    await I.seeValueText("99")
  })

  test("should count steps from min", async () => {
    await I.controls.num("min", "5")
    await I.controls.num("step", "10")
    await I.focusThumb()

    await I.pressKey("ArrowRight")
    await I.seeValueText("15")

    await I.pressKey("End")
    await I.seeValueText("95")

    await I.pressKey("Home")
    await I.seeValueText("5")
  })

  test("should stop at min and max with arrow keys", async () => {
    await I.focusThumb()

    await I.pressKey("ArrowLeft")
    await I.seeValueText("0")

    await I.pressKey("End")
    await I.pressKey("ArrowRight")
    await I.seeValueText("100")
  })

  test("should reach a negative min", async () => {
    await I.controls.num("min", "-50")
    await I.focusThumb()

    await I.pressKey("ArrowLeft")
    await I.seeValueText("-1")

    await I.pressKey("Home")
    await I.seeValueText("-50")
  })

  test("should round a track press to the nearest step", async () => {
    await I.controls.num("step", "10")

    await I.mousedownAt({ x: 0.83 })
    await I.seeValueText("80")
  })
})

test.describe("slider / pointer", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel(page)
    await I.goto()
  })

  test("should stop at max when dragged past the end", async () => {
    await I.mousedownAt({ x: 0.5 })
    await I.mousemoveTo({ x: 1.2 })
    await I.seeValueText("100")
  })

  test("should keep dragging when the pointer leaves the track", async () => {
    await I.mousedownAt({ x: 0.5 })
    await I.mousemoveTo({ x: 0.7, below: 150 })
    await I.seeValueText("70")
  })

  test("should stop following the pointer after release", async () => {
    await I.mousedownAt({ x: 0.5 })
    await I.mouseup()
    await I.mousemoveTo({ x: 0.9 })
    await I.seeValueText("50")
  })

  test("should not move the thumb when it is grabbed off center", async () => {
    await I.mousedownAt({ x: 0.5 })
    await I.mouseup()

    await I.grabThumb({ offset: 6 })
    await I.seeThumbIsFocused()
    await I.mouseup()
    await I.seeValueText("50")
  })

  test("should reach both ends when the thumb is grabbed off center", async () => {
    await I.mousedownAt({ x: 0.5 })
    await I.mouseup()

    await I.grabThumb({ offset: 6 })
    await I.mousemoveTo({ x: 1.2 })
    await I.mouseup()
    await I.seeValueText("100")

    await I.grabThumb({ offset: -6 })
    await I.mousemoveTo({ x: -0.2 })
    await I.mouseup()
    await I.seeValueText("0")
  })

  test("should mark the thumb as dragging until release", async () => {
    await I.mousedownAt({ x: 0.5 })
    await I.mousemoveTo({ x: 0.7 })
    await I.seeThumbIsDragging()

    await I.mouseup()
    await I.dontSeeThumbIsDragging()
  })

  test("should ignore a right click on the track", async () => {
    await I.rightClickAt({ x: 0.8 })
    await I.seeValueText("0")
  })

  test("should focus the thumb on label click", async () => {
    await I.clickLabel()
    await I.seeThumbIsFocused()
  })
})

test.describe("slider / right to left", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel(page)
    await I.goto()
    await I.controls.select("dir", "rtl")
  })

  test("should increase with the left arrow and decrease with the right arrow", async () => {
    await I.focusThumb()

    await I.pressKey("ArrowLeft", 2)
    await I.seeValueText("2")

    await I.pressKey("ArrowRight")
    await I.seeValueText("1")
  })

  test("should start from the right", async () => {
    await I.mousedownAt({ x: 0.2 })
    await I.seeValueText("80")

    await I.mousemoveTo({ x: 0.1 })
    await I.seeValueText("90")
  })
})

test.describe("slider / vertical", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel(page)
    await I.goto()
    await I.controls.select("orientation", "vertical")
  })

  test("should move with the up and down arrows", async () => {
    await I.focusThumb()

    await I.pressKey("ArrowUp", 2)
    await I.seeValueText("2")

    await I.pressKey("ArrowDown")
    await I.seeValueText("1")
  })

  test("should ignore the left and right arrows", async () => {
    await I.focusThumb()

    await I.pressKey("ArrowRight")
    await I.seeValueText("0")
  })

  test("should start from the bottom", async () => {
    await I.mousedownAt({ y: 0.2 })
    await I.seeValueText("20")

    await I.mousemoveTo({ y: 0.7 })
    await I.seeValueText("70")
  })
})

test.describe("slider / disabled", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel(page)
    await I.goto()
    await I.controls.bool("disabled")
  })

  test("should take the thumb out of the tab order", async () => {
    await I.seeThumbIsDisabled()
  })

  test("should ignore a track press", async () => {
    await I.mousedownAt({ x: 0.8 })
    await I.seeValueText("0")
  })
})

test.describe("slider / disabled while focused", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel(page)
    await I.goto()
    await I.focusThumb()
    await I.seeFocusState()
    await I.toggleDisabled()
  })

  test("should not look focused", async () => {
    await I.seeThumbIsDisabled()
    await I.dontSeeFocusState()
  })

  test("should work again once enabled", async () => {
    await I.toggleDisabled()
    await I.dontSeeFocusState()
    await I.focusThumb()
    await I.pressKey("ArrowRight")
    await I.seeFocusState()
    await I.seeValueText("1")
  })
})

test.describe("slider / range", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel(page)
    await I.goto("/range-slider/basic")
  })

  test("should tab through the thumbs in order", async () => {
    await I.focusThumb(0)
    await I.pressKey("Tab")
    await I.seeThumbIsFocused(1)
  })

  test("should keep focus on the thumb while its value changes", async () => {
    await I.focusThumb(1)
    await I.pressKey("ArrowRight", 3)
    await I.seeThumbValue({ index: 1, value: 63 })
    await I.seeThumbIsFocused(1)
  })

  test("should stop at the other thumb with home and end", async () => {
    await I.focusThumb(1)
    await I.pressKey("Home")
    await I.seeThumbValue({ index: 1, value: 10 })

    await I.pressKey("End")
    await I.seeThumbValue({ index: 1, value: 100 })

    await I.focusThumb(0)
    await I.pressKey("End")
    await I.seeThumbValue({ index: 0, value: 100 })

    await I.pressKey("Home")
    await I.seeThumbValue({ index: 0, value: 0 })
  })

  test("should stop at the other thumb with arrow keys", async () => {
    await I.focusThumb(0)
    await I.pressKey("PageUp", 6)
    await I.seeThumbValue({ index: 0, value: 60 })
    await I.seeThumbValue({ index: 1, value: 60 })
  })

  test("should count steps from min, not from the other thumb", async () => {
    await I.controls.num("step", "3")
    await I.focusThumb(1)

    await I.pressKey("End")
    await I.seeThumbValue({ index: 1, value: 99 })

    await I.pressKey("ArrowLeft")
    await I.seeThumbValue({ index: 1, value: 96 })
  })

  test("should keep each thumb's limits at the other thumb", async () => {
    await I.seeThumbLimits({ index: 0, min: 0, max: 60 })
    await I.seeThumbLimits({ index: 1, min: 10, max: 100 })

    await I.focusThumb(0)
    await I.pressKey("ArrowRight")
    await I.seeThumbLimits({ index: 1, min: 11, max: 100 })
  })

  test("should move the nearest thumb on track press", async () => {
    await I.mousedownAt({ x: 0.2 })
    await I.mouseup()
    await I.seeThumbValue({ index: 0, value: 20 })
    await I.seeThumbValue({ index: 1, value: 60 })

    await I.mousedownAt({ x: 0.8 })
    await I.mouseup()
    await I.seeThumbValue({ index: 0, value: 20 })
    await I.seeThumbValue({ index: 1, value: 80 })
  })

  test("should move the upper thumb when pressing above stacked thumbs", async () => {
    await I.focusThumb(0)
    await I.pressKey("End")

    await I.mousedownAt({ x: 0.8 })
    await I.seeThumbValue({ index: 0, value: 60 })
    await I.seeThumbValue({ index: 1, value: 80 })
  })

  test("should move the lower thumb when pressing below stacked thumbs", async () => {
    await I.focusThumb(0)
    await I.pressKey("End")

    await I.mousedownAt({ x: 0.3 })
    await I.seeThumbValue({ index: 0, value: 30 })
    await I.seeThumbValue({ index: 1, value: 60 })
  })

  test("should move the lower thumb when dragging down from stacked thumbs", async () => {
    await I.focusThumb(0)
    await I.pressKey("End")

    await I.grabThumb({ index: 1 })
    await I.mousemoveTo({ x: 0.3 })
    await I.mouseup()
    await I.seeThumbValue({ index: 0, value: 30 })
    await I.seeThumbValue({ index: 1, value: 60 })
    await I.seeThumbIsFocused(0)
  })

  test("should not hand the drag over when a thumb is dragged into another", async () => {
    await I.grabThumb({ index: 0 })
    await I.mousemoveTo({ x: 0.7 })
    await I.mousemoveTo({ x: 0.9 })
    await I.mouseup()
    await I.seeThumbValue({ index: 0, value: 60 })
    await I.seeThumbValue({ index: 1, value: 60 })
    await I.seeThumbIsFocused(0)
  })
})

test.describe("slider / thumb collision", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel(page)
    await I.goto("/range-slider/basic")
  })

  test("should stop at the other thumb by default", async () => {
    await I.grabThumb({ index: 0 })
    await I.mousemoveTo({ x: 0.8 })
    await I.seeThumbValue({ index: 0, value: 60 })
    await I.seeThumbValue({ index: 1, value: 60 })
  })

  test("should push the other thumb", async () => {
    await I.controls.select("thumbCollisionBehavior", "push")
    await I.grabThumb({ index: 0 })
    await I.mousemoveTo({ x: 0.8 })
    await I.seeThumbValue({ index: 0, value: 80 })
    await I.seeThumbValue({ index: 1, value: 80 })
  })

  test("should swap with the other thumb", async () => {
    await I.controls.select("thumbCollisionBehavior", "swap")
    await I.grabThumb({ index: 0 })
    await I.mousemoveTo({ x: 0.8 })
    await I.seeThumbValue({ index: 0, value: 60 })
    await I.seeThumbValue({ index: 1, value: 80 })
  })
})

test.describe("slider / drag past a thumb and back", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel(page)
    await I.goto("/range-slider/basic")
  })

  test("should leave a pushed thumb where it ended up", async () => {
    await I.controls.select("thumbCollisionBehavior", "push")
    await I.grabThumb({ index: 0 })
    await I.mousemoveTo({ x: 0.8 })
    await I.seeThumbValue({ index: 1, value: 80 })

    await I.mousemoveTo({ x: 0.3 })
    await I.mouseup()
    await I.seeThumbValue({ index: 0, value: 30 })
    await I.seeThumbValue({ index: 1, value: 80 })
    await I.seeThumbIsFocused(0)
  })

  test("should hand a swapped drag over and back", async () => {
    await I.controls.select("thumbCollisionBehavior", "swap")
    await I.grabThumb({ index: 0 })
    await I.mousemoveTo({ x: 0.8 })
    await I.seeThumbValue({ index: 1, value: 80 })

    await I.mousemoveTo({ x: 0.3 })
    await I.mouseup()
    await I.seeThumbValue({ index: 0, value: 30 })
    await I.seeThumbValue({ index: 1, value: 60 })
    await I.seeThumbIsFocused(0)
  })
})
