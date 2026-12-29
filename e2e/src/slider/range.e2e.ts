import { SliderModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: SliderModel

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
    await I.seeThumbValue({ index: 1, value: 63 })
    await I.seeThumbIsFocused(1)
  })

  test("Home and End stop at the other thumb", async () => {
    await I.focusThumb(1)
    await I.pressKey("Home")
    await I.seeThumbValue({ index: 1, value: 20 })

    await I.pressKey("End")
    await I.seeThumbValue({ index: 1, value: 100 })

    await I.focusThumb(0)
    await I.pressKey("End")
    await I.seeThumbValue({ index: 0, value: 100 })

    await I.pressKey("Home")
    await I.seeThumbValue({ index: 0, value: 0 })
  })

  test("arrow keys stop at the other thumb", async () => {
    await I.focusThumb(0)
    await I.pressKey("PageUp", 5)
    await I.seeThumbValue({ index: 0, value: 60 })
    await I.seeThumbValue({ index: 1, value: 60 })
  })

  test("counts steps from min, not from the other thumb", async ({ controls }) => {
    await controls.num("step", "3")
    await I.focusThumb(1)

    await I.pressKey("End")
    await I.seeThumbValue({ index: 1, value: 99 })

    await I.pressKey("ArrowLeft")
    await I.seeThumbValue({ index: 1, value: 96 })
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
    await I.clickControl({ percent: 30 })
    await I.seeThumbValue({ index: 0, value: 30 })
    await I.seeThumbValue({ index: 1, value: 60 })

    await I.clickControl({ percent: 80 })
    await I.seeThumbValue({ index: 0, value: 30 })
    await I.seeThumbValue({ index: 1, value: 80 })
  })
})
