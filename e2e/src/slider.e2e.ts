import { SliderModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"

// Pointer held across other steps, like a controls change mid-drag
async function pressControlAt(page: Page, percent: number) {
  const point = await I.grabPointAtPercent(percent)
  await page.mouse.move(point.x, point.y)
  await page.mouse.down()
}

async function movePointerTo(page: Page, percent: number) {
  const point = await I.grabPointAtPercent(percent)
  await page.mouse.move(point.x, point.y)
}

// The example's readout with this label
function output(page: Page, label: string) {
  return page
    .locator(".output")
    .filter({ has: page.getByText(label, { exact: true }) })
    .locator("pre")
}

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
    await I.clickControlAtPercent(80)
    await I.seeThumbIsFocused()
    await I.seeValueText("80")
  })

  test("[pointer] should set the value on drag", async ({ page }) => {
    await pressControlAt(page, 80)
    await I.seeValueText("80")
    await movePointerTo(page, 90)
    await page.mouse.up()
    await I.seeValueText("90")
  })

  test("should clamp the value when max drops below it", async ({ controls }) => {
    await I.clickControlAtPercent(80)
    await I.seeValueText("80")

    await controls.num("max", "40")

    await I.seeValueText("40")
  })

  test("[pointer] should respect a lower max before the drag ends", async ({ page, controls }) => {
    await pressControlAt(page, 80)
    await movePointerTo(page, 90)
    await I.seeValueText("90")

    await controls.num("max", "40")
    await page.mouse.up()

    await I.seeValueText("40")
  })

  test("[pointer] should respect a higher min before the drag ends", async ({ page, controls }) => {
    await pressControlAt(page, 20)
    await movePointerTo(page, 10)
    await I.seeValueText("10")

    await controls.num("min", "60")
    await page.mouse.up()

    await I.seeValueText("60")
  })

  test("[origin] 'start' (default): fills from the left edge up to the value", async () => {
    await I.clickControlAtPercent(75)
    await I.seeValueText("75")
    await I.seeRangeInsetPercent({ start: 0, end: 25 })
  })

  test("[origin] 'end': fills from the value up to the right edge", async ({ controls }) => {
    await controls.select("origin", "end")
    await I.clickControlAtPercent(25)
    await I.seeValueText("25")
    await I.seeRangeInsetPercent({ start: 25, end: 0 })
  })

  test("[origin] 'center': fills toward whichever side the value is on", async ({ controls }) => {
    await controls.select("origin", "center")

    await I.clickControlAtPercent(30)
    await I.seeValueText("30")
    await I.seeRangeInsetPercent({ start: 30, end: 50 })

    await I.clickControlAtPercent(70)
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

test.describe("slider / off-grid max", () => {
  test.beforeEach(async ({ page, controls, ui }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/basic")
    await ui.clickControls()
    await controls.num("step", "3")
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
    I = new SliderModel({ page })
    await page.goto("/slider/disabled-thumb")
  })

  test("marks the thumb and its hidden input as disabled", async () => {
    await I.seeThumbIsDisabled(1)
    await I.dontSeeThumbIsDisabled(0)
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
    await I.dragThumbToPercent(1, 90)
    await I.seeValueText("20 – 50 – 80")
  })

  test("[pointer] pressing the track moves the closest enabled thumb", async () => {
    await I.clickControlAtPercent(70)
    await I.seeValueText("20 – 50 – 70")
    await I.seeThumbIsFocused(2)
  })

  test("[push] pushing stops at the disabled thumb", async ({ controls }) => {
    await controls.select("thumbCollisionBehavior", "push")
    await I.dragThumbToPercent(2, 10)
    await I.seeValueText("20 – 50 – 50")
  })

  test("[swap] doesn't swap with the disabled thumb", async ({ controls }) => {
    await controls.select("thumbCollisionBehavior", "swap")
    await I.dragThumbToPercent(0, 90)
    await I.seeValueText("50 – 50 – 80")
  })
})

test.describe("slider / stacked thumbs", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/range")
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

    await I.clickControlAtPercent(30)

    await I.seeThumbValue(1, 60)
    expect(await I.grabThumbValue(0)).toBeLessThan(60)
  })

  test("[pointer] clicking above the stack moves the upper thumb", async () => {
    await stackAtUpper()

    await I.clickControlAtPercent(90)

    await I.seeThumbValue(0, 60)
    expect(await I.grabThumbValue(1)).toBeGreaterThan(60)
  })

  test("[pointer] dragging down out of the stack moves the lower thumb", async () => {
    await stackAtUpper()

    await I.dragThumbToPercent(1, 30)

    await I.seeThumbValue(1, 60)
    expect(await I.grabThumbValue(0)).toBeLessThan(60)
    await I.seeThumbIsFocused(0)
  })

  test("[pointer] a thumb dragged into another stops there", async ({ page }) => {
    const start = await I.grabPointAtPercent(await I.grabThumbValue(0))
    await page.mouse.move(start.x, start.y)
    await page.mouse.down()
    await movePointerTo(page, 70)
    await movePointerTo(page, 80)
    await movePointerTo(page, 90)
    await page.mouse.up()

    await I.seeThumbValue(0, 60)
    await I.seeThumbValue(1, 60)
    await I.seeThumbIsFocused(0)
  })
})

test.describe("slider / steps", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/basic")
  })

  test("moves by exactly the large step from any value", async () => {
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

  test("stays on the last step when a large step goes past max", async ({ controls }) => {
    await controls.num("step", "3")
    await I.focusThumb()
    await I.pressKey("End")

    await I.pressKey("Shift+ArrowRight")
    await I.seeValueText("99")

    await I.pressKey("PageUp")
    await I.seeValueText("99")
  })

  test("counts steps from min", async ({ controls }) => {
    await controls.num("min", "5")
    await controls.num("step", "10")
    await I.focusThumb()

    await I.pressKey("ArrowRight")
    await I.seeValueText("15")

    await I.pressKey("End")
    await I.seeValueText("95")

    await I.pressKey("Home")
    await I.seeValueText("5")
  })

  test("stops at min and max with arrow keys", async () => {
    await I.focusThumb()

    await I.pressKey("ArrowLeft")
    await I.seeValueText("0")

    await I.pressKey("End")
    await I.pressKey("ArrowRight")
    await I.seeValueText("100")
  })

  test("reaches a negative min", async ({ controls }) => {
    await controls.num("min", "-50")
    await I.focusThumb()

    await I.pressKey("ArrowLeft")
    await I.seeValueText("-1")

    await I.pressKey("Home")
    await I.seeValueText("-50")
  })

  test("rounds a track press to the nearest step", async ({ controls }) => {
    await controls.num("step", "10")

    await I.clickControlAtPercent(83)
    await I.seeValueText("80")
  })
})

test.describe("slider / pointer", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/basic")
  })

  test("stops at max when dragged past the end", async ({ page }) => {
    await pressControlAt(page, 50)
    await movePointerTo(page, 120)
    await I.seeValueText("100")
  })

  test("keeps dragging when the pointer leaves the track", async ({ page }) => {
    await pressControlAt(page, 50)
    const point = await I.grabPointAtPercent(70)
    await page.mouse.move(point.x, point.y + 150)
    await I.seeValueText("70")
  })

  test("stops following the pointer after release", async ({ page }) => {
    await I.clickControlAtPercent(50)
    await movePointerTo(page, 90)
    await I.seeValueText("50")
  })

  test("doesn't move the thumb when it is grabbed off center", async ({ page }) => {
    await I.clickControlAtPercent(50)

    const point = await I.grabPointAtPercent(50)
    await page.mouse.move(point.x + 6, point.y)
    await page.mouse.down()
    await I.seeThumbIsFocused()
    await page.mouse.up()
    await I.seeValueText("50")
  })

  test("reaches both ends when the thumb is grabbed off center", async ({ page }) => {
    await I.clickControlAtPercent(50)

    const right = await I.grabPointAtPercent(50)
    await page.mouse.move(right.x + 6, right.y)
    await page.mouse.down()
    await movePointerTo(page, 120)
    await page.mouse.up()
    await I.seeValueText("100")

    const left = await I.grabPointAtPercent(100)
    await page.mouse.move(left.x - 6, left.y)
    await page.mouse.down()
    await movePointerTo(page, -20)
    await page.mouse.up()
    await I.seeValueText("0")
  })

  test("a track press focuses the thumb without a focus ring", async ({ page }) => {
    await I.clickControlAtPercent(80)
    await I.seeThumbIsFocused()
    await expect(page.locator("[data-slider-thumb]:focus-visible")).toHaveCount(0)
  })

  test("marks the thumb as dragging until release", async ({ page }) => {
    const thumb = page.getByRole("slider")
    await pressControlAt(page, 50)
    await movePointerTo(page, 70)
    await expect(thumb).toHaveAttribute("data-dragging", "")

    await page.mouse.up()
    await expect(thumb).not.toHaveAttribute("data-dragging")
  })

  test("clicking the label focuses the thumb", async ({ page }) => {
    await page.locator("[data-slider-label]").click()
    await I.seeThumbIsFocused()
  })

  test("ignores a right click on the track", async ({ page }) => {
    const point = await I.grabPointAtPercent(80)
    await page.mouse.click(point.x, point.y, { button: "right" })
    await I.seeValueText("0")
  })
})

test.describe("slider / disabled and read-only", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/range")
  })

  test("disabled: ignores presses and drags, and can't be tabbed to", async ({ page, controls }) => {
    await controls.bool("disabled")
    await I.clickControlAtPercent(80)
    await I.dragThumbToPercent(0, 40)
    await I.seeValueText("20 – 60")
    await expect(page.getByRole("slider").first()).not.toHaveAttribute("tabindex")
  })

  test("read-only: can be focused but not changed", async ({ controls }) => {
    await controls.bool("readOnly")
    await I.focusThumb(0)
    await I.seeThumbIsFocused(0)
    await I.pressKey("ArrowRight")
    await I.pressKey("End")
    await I.clickControlAtPercent(80)
    await I.dragThumbToPercent(0, 40)
    await I.seeValueText("20 – 60")
  })
})

test.describe("slider / right to left", () => {
  test.beforeEach(async ({ page, controls }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/basic")
    await controls.select("dir", "rtl")
  })

  test("increases with the left arrow and decreases with the right arrow", async () => {
    await I.focusThumb()

    await I.pressKey("ArrowLeft", 2)
    await I.seeValueText("2")

    await I.pressKey("ArrowRight")
    await I.seeValueText("1")
  })

  test("starts from the right", async ({ page }) => {
    await pressControlAt(page, 20)
    await I.seeValueText("80")

    await movePointerTo(page, 10)
    await I.seeValueText("90")
  })
})

test.describe("slider / vertical", () => {
  test.beforeEach(async ({ page, controls }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/basic")
    await controls.select("orientation", "vertical")
  })

  test("moves with the up and down arrows", async () => {
    await I.focusThumb()

    await I.pressKey("ArrowUp", 2)
    await I.seeValueText("2")

    await I.pressKey("ArrowDown")
    await I.seeValueText("1")
  })

  test("ignores the left and right arrows", async () => {
    await I.focusThumb()

    await I.pressKey("ArrowRight")
    await I.seeValueText("0")
  })

  test("starts from the bottom", async ({ page }) => {
    await pressControlAt(page, 20)
    await I.seeValueText("20")

    await movePointerTo(page, 70)
    await I.seeValueText("70")
  })
})

test.describe("slider / range", () => {
  // values [20, 60]
  test.beforeEach(async ({ page }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/range")
  })

  test("tabs through the thumbs in order", async () => {
    await I.focusThumb(0)
    await I.pressKey("Tab")
    await I.seeThumbIsFocused(1)
  })

  test("keeps focus on the thumb while its value changes", async () => {
    await I.focusThumb(1)
    await I.pressKey("ArrowRight", 3)
    await I.seeThumbValue(1, 63)
    await I.seeThumbIsFocused(1)
  })

  test("Home and End stop at the other thumb", async () => {
    await I.focusThumb(1)
    await I.pressKey("Home")
    await I.seeThumbValue(1, 20)

    await I.pressKey("End")
    await I.seeThumbValue(1, 100)

    await I.focusThumb(0)
    await I.pressKey("End")
    await I.seeThumbValue(0, 100)

    await I.pressKey("Home")
    await I.seeThumbValue(0, 0)
  })

  test("arrow keys stop at the other thumb", async () => {
    await I.focusThumb(0)
    await I.pressKey("PageUp", 5)
    await I.seeThumbValue(0, 60)
    await I.seeThumbValue(1, 60)
  })

  test("counts steps from min, not from the other thumb", async ({ controls }) => {
    await controls.num("step", "3")
    await I.focusThumb(1)

    await I.pressKey("End")
    await I.seeThumbValue(1, 99)

    await I.pressKey("ArrowLeft")
    await I.seeThumbValue(1, 96)
  })

  test("each thumb's limits follow the other thumb", async ({ page }) => {
    const thumbs = page.getByRole("slider")
    await expect(thumbs.nth(0)).toHaveAttribute("aria-valuemax", "60")
    await expect(thumbs.nth(1)).toHaveAttribute("aria-valuemin", "20")

    await I.focusThumb(0)
    await I.pressKey("ArrowRight")
    await expect(thumbs.nth(1)).toHaveAttribute("aria-valuemin", "21")
  })

  test("clicking the label focuses the first thumb", async ({ page }) => {
    await page.locator("[data-slider-label]").click()
    await I.seeThumbIsFocused(0)
  })

  test("a track press moves the nearest thumb", async () => {
    await I.clickControlAtPercent(30)
    await I.seeThumbValue(0, 30)
    await I.seeThumbValue(1, 60)

    await I.clickControlAtPercent(80)
    await I.seeThumbValue(0, 30)
    await I.seeThumbValue(1, 80)
  })
})

test.describe("slider / thumb collision", () => {
  // values [20, 60]
  test.beforeEach(async ({ page }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/range")
  })

  test("pushes the other thumb", async ({ controls }) => {
    await controls.select("thumbCollisionBehavior", "push")
    await I.dragThumbToPercent(0, 80)
    await I.seeThumbValue(0, 80)
    await I.seeThumbValue(1, 80)
  })

  test("swaps with the other thumb", async ({ controls }) => {
    await controls.select("thumbCollisionBehavior", "swap")
    await I.dragThumbToPercent(0, 80)
    await I.seeThumbValue(0, 60)
    await I.seeThumbValue(1, 80)
  })
})

test.describe("slider / drag past a thumb and back", () => {
  // values [20, 60]
  test.beforeEach(async ({ page }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/range")
  })

  test("[push] leaves the pushed thumb where it ended up", async ({ page, controls }) => {
    await controls.select("thumbCollisionBehavior", "push")
    await pressControlAt(page, 20)
    await movePointerTo(page, 80)
    await I.seeValueText("80 – 80")

    await movePointerTo(page, 30)
    await page.mouse.up()
    await I.seeValueText("30 – 80")
    await I.seeThumbIsFocused(0)
  })

  test("[swap] hands the drag over and back", async ({ page, controls }) => {
    await controls.select("thumbCollisionBehavior", "swap")
    await pressControlAt(page, 20)
    await movePointerTo(page, 80)
    await I.seeValueText("60 – 80")

    await movePointerTo(page, 30)
    await page.mouse.up()
    await I.seeValueText("30 – 60")
    await I.seeThumbIsFocused(0)
  })
})

test.describe("slider / minimum gap", () => {
  // values [9, 17] of 24, at least 4 apart
  test.beforeEach(async ({ page }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/range-prevent-overlap")
  })

  test("[keyboard] keys stop at the gap", async () => {
    await I.focusThumb(0)
    await I.pressKey("End")
    await I.seeThumbValue(0, 13)
    await I.pressKey("ArrowRight")
    await I.seeThumbValue(0, 13)

    await I.pressKey("Home")
    await I.focusThumb(1)
    await I.pressKey("Home")
    await I.seeThumbValue(1, 4)
  })

  test("[keyboard] a large step goes as far as the gap allows", async () => {
    await I.focusThumb(0)
    await I.pressKey("PageUp")
    await I.seeThumbValue(0, 13)
  })

  test("[pointer] a drag stops at the gap", async () => {
    await I.dragThumbToPercent(0, 100)
    await I.seeThumbValue(0, 13)
    await I.seeThumbValue(1, 17)
  })
})

test.describe("slider / controlled range", () => {
  // values [200, 600] of 1000
  test.beforeEach(async ({ page }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/range-controlled")
  })

  test("presets move both thumbs past their old positions", async ({ ui }) => {
    await ui.clickButton("$500+")
    await I.seeThumbValue(0, 500)
    await I.seeThumbValue(1, 1000)

    await ui.clickButton("Under $250")
    await I.seeThumbValue(0, 0)
    await I.seeThumbValue(1, 250)
  })

  test("keys continue from the preset", async ({ ui }) => {
    await ui.clickButton("$500+")
    await I.focusThumb(0)
    await I.pressKey("ArrowRight")
    await I.seeThumbValue(0, 510)
  })
})

test.describe("slider / change end", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/change-end")
  })

  test("[pointer] a drag commits when the pointer lifts", async ({ page }) => {
    await pressControlAt(page, 50)
    await movePointerTo(page, 70)
    await expect(output(page, "onValueChange")).toHaveText("70")
    await expect(output(page, "onValueChangeEnd")).toHaveText("50")

    await page.mouse.up()
    await expect(output(page, "onValueChangeEnd")).toHaveText("70")
  })

  test("[pointer] a track press commits", async ({ page }) => {
    await I.clickControlAtPercent(25)
    await expect(output(page, "onValueChangeEnd")).toHaveText("25")
  })

  test("[keyboard] a key press commits", async ({ page }) => {
    await I.focusThumb()
    await I.pressKey("ArrowRight")
    await expect(output(page, "onValueChangeEnd")).toHaveText("51")
  })
})

test.describe("slider / form", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/form")
  })

  test("submits the value under its name", async ({ page, ui }) => {
    await I.clickControlAtPercent(70)
    await ui.clickButton("Submit")
    await expect(output(page, "Submitted")).toContainText(`"budget":"70"`)
  })

  test("reset restores the default value", async ({ ui }) => {
    await I.clickControlAtPercent(70)
    await I.seeThumbValue(0, 70)
    await ui.clickButton("Reset")
    await I.seeThumbValue(0, 20)
  })
})

test.describe("slider / log scale", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/log-scale")
  })

  test("places the value along the scale", async () => {
    await I.seeThumbValue(0, 440)
    // 440 Hz sits at 44.75% of a 20 Hz – 20 kHz log track
    await I.seeRangeInsetPercent({ start: 0, end: 55.25 })
  })

  test("a press at the middle of the track picks the geometric middle", async () => {
    await I.clickControlAtPercent(50)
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
