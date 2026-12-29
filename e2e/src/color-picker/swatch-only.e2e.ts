import { ColorPickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ColorPickerModel

test.describe("color-picker / swatch-only", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/swatch-only")
  })

  test("should update the value text when a swatch is clicked", async () => {
    await I.seeValueText("rgba(34, 197, 94, 1)")
    await I.seeSwatchTriggerIsChecked({ value: "#22C55E" })

    await I.clickSwatchTrigger({ value: "#A855F7" })
    await I.seeValueText("rgba(168, 85, 247, 1)")
    await I.seeSwatchTriggerIsChecked({ value: "#A855F7" })
    await I.dontSeeSwatchTriggerIsChecked({ value: "#22C55E" })
  })
})
