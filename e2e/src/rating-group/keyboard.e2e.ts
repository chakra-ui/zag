import { RatingGroupModel } from "@zag-js/testing/playwright"
import { test, expect, type Page } from "../../_test"

const resetButton = (page: Page) => page.getByRole("button", { name: "Reset" })

let I: RatingGroupModel

test.describe("rating / keyboard", () => {
  test.beforeEach(async ({ page }) => {
    I = new RatingGroupModel({ page })
    await page.goto("/rating-group/basic")
  })

  test("should select value on arrow left/right", async () => {
    await I.focusItem(3)

    await I.pressKey("ArrowRight")
    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused(4)

    await I.pressKey("ArrowLeft")
    await I.pressKey("ArrowLeft")
    await I.seeItemIsFocused(3)
  })

  test("should have a single tab stop on the checked item", async ({ page }) => {
    await I.clickLabel()
    await I.seeItemIsFocused(3)

    await I.pressKey("Tab")
    await expect(resetButton(page)).toBeFocused()
  })

  test("should stop at the last item", async () => {
    await I.focusItem(3)
    await I.pressKey("End")
    await I.pressKey("ArrowRight")
    await I.seeValue("5")
  })

  test("should flip arrow keys in right-to-left layouts", async ({ controls }) => {
    await controls.select("dir", "rtl")
    await I.focusItem(3)

    await I.pressKey("ArrowLeft")
    await I.seeValue("3")

    await I.pressKey("ArrowRight")
    await I.seeValue("2.5")
  })

  test("should select value on arrow home/end", async () => {
    await I.focusItem(3)

    await I.pressKey("Home")
    await I.seeItemIsFocused(1)
    await I.seeItemIsHighlighted(1)

    await I.pressKey("End")
    await I.seeItemIsFocused(5)
    await I.seeItemIsHighlighted(5)
  })

  test("should remain focusable when value is 0", async () => {
    await I.focusItem(3)

    // decrease value to 0
    await I.pressKey("ArrowLeft", 5)
    await I.seeValue("0")

    // blur and verify first item is still focusable
    await I.pressKey("Tab")
    await I.seeItemIsTabbable(1)
  })

  test("should not mark any item as checked when value is 0", async () => {
    await I.seeItemIsChecked(3)

    await I.focusItem(3)

    // decrease value to 0
    await I.pressKey("ArrowLeft", 5)
    await I.seeValue("0")
    await I.dontSeeCheckedItem()
  })
})
