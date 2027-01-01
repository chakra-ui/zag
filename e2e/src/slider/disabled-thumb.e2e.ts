import { SliderModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: SliderModel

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

  test("stops looking focused when the focused thumb is disabled", async ({ page }) => {
    const checkbox = page.getByRole("checkbox", { name: "Disable the middle thumb" })
    await checkbox.uncheck()
    await I.focusThumb(1)
    await I.seeIsFocused()

    // Clicked from script, so focus stays on the thumb
    await checkbox.evaluate((el: HTMLElement) => el.click())
    await I.seeThumbIsDisabled(1)
    await I.dontSeeIsFocused()
  })

  test("[pointer] dragging the disabled thumb does nothing", async () => {
    await I.dragThumb({ index: 1, percent: 90 })
    await I.seeValueText("20 – 50 – 80")
  })

  test("[pointer] pressing the track moves the closest enabled thumb", async () => {
    await I.clickControl({ percent: 70 })
    await I.seeValueText("20 – 50 – 70")
    await I.seeThumbIsFocused(2)
  })

  test("[push] pushing stops at the disabled thumb", async ({ controls }) => {
    await controls.select("thumbCollisionBehavior", "push")
    await I.dragThumb({ index: 2, percent: 10 })
    await I.seeValueText("20 – 50 – 50")
  })

  test("[swap] doesn't swap with the disabled thumb", async ({ controls }) => {
    await controls.select("thumbCollisionBehavior", "swap")
    await I.dragThumb({ index: 0, percent: 90 })
    await I.seeValueText("50 – 50 – 80")
  })
})
