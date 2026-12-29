import { RatingGroupModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

const resetButton = (page: Page) => page.getByRole("button", { name: "Reset" })

let I: RatingGroupModel

test.describe("rating / properties", () => {
  test.beforeEach(async ({ page }) => {
    I = new RatingGroupModel({ page })
    await page.goto("/rating-group/basic")
  })

  test("should not be selectable when disabled", async ({ controls }) => {
    await controls.bool("disabled")
    await I.seeIsDisabled()
  })

  test("should not be selectable when is readonly", async ({ controls }) => {
    await controls.bool("readOnly")
    await I.seeIsReadOnly()

    await I.clickItem(5)
    await I.seeValue("2.5")
  })

  test("should take every item out of the tab order when disabled", async ({ controls }) => {
    await controls.bool("disabled")
    await I.dontSeeItemIsTabbable(1)
    await I.dontSeeItemIsTabbable(3)
  })

  test("should round the value when half items are turned off", async ({ controls }) => {
    await controls.num("step", "1")
    await I.seeValue("3")
  })

  test("should restore the default value on form reset", async ({ page }) => {
    await I.clickItem(5)
    await I.seeValue("5")

    await resetButton(page).click()
    await I.seeValue("2.5")
  })
})
