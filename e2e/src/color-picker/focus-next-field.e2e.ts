import { ColorPickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ColorPickerModel

test.describe("color-picker / focus moved on value change", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/focus-next-field")
  })

  test("should keep focus where onValueChange moved it", async ({ ui }) => {
    await I.clickTrigger()
    await I.clickSwatchTrigger({ index: 1 })
    await ui.seeElementStaysFocused("next-field")
  })
})
