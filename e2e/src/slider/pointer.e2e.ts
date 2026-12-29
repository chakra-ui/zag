import { SliderModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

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

  test("keeps dragging when the pointer leaves the track", async ({ page }) => {
    await I.pressPointerAt({ percent: 50 })
    const point = await I.grabPoint({ percent: 70 })
    await page.mouse.move(point.x, point.y + 150)
    await I.seeValueText("70")
  })

  test("stops following the pointer after release", async () => {
    await I.clickControl({ percent: 50 })
    await I.movePointerTo({ percent: 90 })
    await I.seeValueText("50")
  })

  test("doesn't move the thumb when it is grabbed off center", async ({ page }) => {
    await I.clickControl({ percent: 50 })

    const point = await I.grabPoint({ percent: 50 })
    await page.mouse.move(point.x + 6, point.y)
    await page.mouse.down()
    await I.seeThumbIsFocused()
    await page.mouse.up()
    await I.seeValueText("50")
  })

  test("reaches both ends when the thumb is grabbed off center", async ({ page }) => {
    await I.clickControl({ percent: 50 })

    const right = await I.grabPoint({ percent: 50 })
    await page.mouse.move(right.x + 6, right.y)
    await page.mouse.down()
    await I.movePointerTo({ percent: 120 })
    await page.mouse.up()
    await I.seeValueText("100")

    const left = await I.grabPoint({ percent: 100 })
    await page.mouse.move(left.x - 6, left.y)
    await page.mouse.down()
    await I.movePointerTo({ percent: -20 })
    await page.mouse.up()
    await I.seeValueText("0")
  })

  test("a track press focuses the thumb without a focus ring", async ({ page }) => {
    await I.clickControl({ percent: 80 })
    await I.seeThumbIsFocused()
    await expect(page.locator("[data-slider-thumb]:focus-visible")).toHaveCount(0)
  })

  test("marks the thumb as dragging until release", async ({ page }) => {
    const thumb = page.getByRole("slider")
    await I.pressPointerAt({ percent: 50 })
    await I.movePointerTo({ percent: 70 })
    await expect(thumb).toHaveAttribute("data-dragging", "")

    await I.releasePointer()
    await expect(thumb).not.toHaveAttribute("data-dragging")
  })

  test("clicking the label focuses the thumb", async ({ page }) => {
    await page.locator("[data-slider-label]").click()
    await I.seeThumbIsFocused()
  })

  test("ignores a right click on the track", async ({ page }) => {
    const point = await I.grabPoint({ percent: 80 })
    await page.mouse.click(point.x, point.y, { button: "right" })
    await I.seeValueText("0")
  })
})
