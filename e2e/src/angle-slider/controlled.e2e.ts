import { AngleSliderModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: AngleSliderModel

test.describe("angle-slider / controlled", () => {
  test.beforeEach(async ({ page }) => {
    I = new AngleSliderModel({ page })
    await page.goto("/angle-slider/controlled")
  })

  test("follows a value set from outside", async ({ page }) => {
    await I.seeValue(45)

    await page.getByRole("button", { name: "180°" }).click()
    await I.seeValue(180)
    await I.seeValueText("180°")
  })

  test("reports its changes to the owner", async ({ page }) => {
    await I.focusThumb()
    await I.pressKey("ArrowRight")

    await I.seeValue(46)
    await expect(page.getByRole("spinbutton", { name: "Rotation in degrees" })).toHaveValue("46")
  })
})
