import { AngleSliderModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const thumb = (page: Page) => page.locator("[data-angle-slider-thumb]")

let I: AngleSliderModel

test.describe("angle-slider", () => {
  test.beforeEach(async ({ page }) => {
    I = new AngleSliderModel({ page })
    await page.goto("/angle-slider/basic")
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

  test("should mark the thumb disabled", async ({ page, controls }) => {
    await expect(thumb(page)).not.toHaveAttribute("aria-disabled")
    await controls.bool("disabled")
    await expect(thumb(page)).toHaveAttribute("aria-disabled", "true")
  })

  test("should mark the thumb read-only", async ({ page, controls }) => {
    await expect(thumb(page)).not.toHaveAttribute("aria-readonly")
    await controls.bool("readOnly")
    await expect(thumb(page)).toHaveAttribute("aria-readonly", "true")
  })

  test("should mark the thumb invalid", async ({ page, controls }) => {
    await expect(thumb(page)).not.toHaveAttribute("aria-invalid")
    await controls.bool("invalid")
    await expect(thumb(page)).toHaveAttribute("aria-invalid", "true")
  })

  test("should mark the value text and markers invalid", async ({ page, controls }) => {
    const valueText = page.locator("[data-angle-slider-value-text]")
    const invalidMarkers = page.locator("[data-angle-slider-marker][data-invalid]")
    await expect(valueText).not.toHaveAttribute("data-invalid")
    await expect(invalidMarkers).toHaveCount(0)
    await controls.bool("invalid")
    await expect(valueText).toHaveAttribute("data-invalid", "")
    await expect(invalidMarkers).toHaveCount(8)
  })

  test("[keyboard] arrows and page keys step the angle", async () => {
    await I.focusThumb()
    await I.pressKey("ArrowUp")
    await I.seeValueText("1deg")
    await I.pressKey("ArrowRight")
    await I.seeValueText("2deg")
    await I.pressKey("PageUp")
    await I.seeValueText("12deg")
    await I.pressKey("PageDown")
    await I.seeValueText("2deg")
    await I.pressKey("ArrowDown")
    await I.seeValueText("1deg")
  })

  test("[pointer] should jump to clicked position on control", async () => {
    // Click directly on the control (not on thumb) should jump to that position
    await I.seeValueText("0deg")

    await I.clickControlAtAngle(90)

    await I.seeValueNear(90, { within: 5 })
  })

  test("[pointer] should maintain relative position when dragging from thumb edge", async () => {
    await I.seeValueText("0deg")

    // Grab the thumb near its edge, not its center
    await I.dragThumbTo(90, { grab: { x: 0.8, y: 0.2 } })

    await I.seeValueNear(90, { within: 5 })
  })

  test("[pointer] should maintain offset throughout drag operation", async () => {
    await I.clickControlAtAngle(45)
    await I.seeValueText("45deg")

    await I.dragThumbTo(180, { grab: { x: 0.8, y: 0.2 } })

    await I.seeValueNear(180, { within: 5 })
  })
})
