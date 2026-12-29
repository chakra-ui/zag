import { SliderModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: SliderModel

async function stackThumbsAtUpper() {
  await I.focusThumb(0)
  await I.pressKey("End")
  await I.seeThumbValue({ index: 0, value: 60 })
  await I.seeThumbValue({ index: 1, value: 60 })
}

test.describe("slider / stacked thumbs", () => {
  // values [20, 60]
  test.beforeEach(async ({ page }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/range")
  })

  test("[pointer] clicking below the stack moves the lower thumb", async () => {
    await stackThumbsAtUpper()

    await I.clickControl({ percent: 30 })
    await I.seeThumbValue({ index: 0, value: 30 })
    await I.seeThumbValue({ index: 1, value: 60 })
  })

  test("[pointer] clicking above the stack moves the upper thumb", async () => {
    await stackThumbsAtUpper()

    await I.clickControl({ percent: 90 })
    await I.seeThumbValue({ index: 0, value: 60 })
    await I.seeThumbValue({ index: 1, value: 90 })
  })

  test("[pointer] dragging down out of the stack moves the lower thumb", async () => {
    await stackThumbsAtUpper()

    await I.dragThumb({ index: 1, percent: 30 })
    await I.seeThumbValue({ index: 0, value: 30 })
    await I.seeThumbValue({ index: 1, value: 60 })
    await I.seeThumbIsFocused(0)
  })

  test("[pointer] a thumb dragged into another stops there", async () => {
    await I.dragThumb({ index: 0, percent: 90, steps: 5 })
    await I.seeThumbValue({ index: 0, value: 60 })
    await I.seeThumbValue({ index: 1, value: 60 })
    await I.seeThumbIsFocused(0)
  })
})
