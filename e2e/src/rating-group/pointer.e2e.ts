import { RatingGroupModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"
import { part } from "../../_utils"

const item = (value: number) => `${part("rating-group", "item")}[aria-posinset="${value}"]`

// Synthetic, since real touch input doesn't fire a bare pointermove
const touchMove = (page: Page, value: number) =>
  page.locator(item(value)).dispatchEvent("pointermove", { pointerType: "touch" })

let I: RatingGroupModel

test.describe("rating / pointer", () => {
  test.beforeEach(async ({ page }) => {
    I = new RatingGroupModel({ page })
    await page.goto("/rating-group/basic")
  })

  test("should be accessible", async () => {
    await I.checkAccessibility()
  })

  test("should set value when item is clicked", async () => {
    await I.clickItem(4)
    await I.seeValue("4")
  })

  test("should only mark the selected rating as checked", async ({ ui }) => {
    await I.seeItemIsChecked(3)
    await I.seeCheckedItemLabel("2.5 stars")

    await ui.movePointerTo(item(5), 10)
    await I.seeItemIsHighlighted(5)
    await I.seeItemIsChecked(3)
  })

  test("should preview the item the pointer first lands on", async () => {
    await I.hoverItem(4)
    await I.seeItemIsHighlighted(4)
  })

  test("should not preview on a touch move", async ({ page }) => {
    await touchMove(page, 5)
    await I.dontSeeItemIsHighlighted(5)
  })

  test("should not preview on a touch move while focused", async ({ page }) => {
    await I.focusItem(3)
    await touchMove(page, 5)
    await I.dontSeeItemIsHighlighted(5)
  })

  test("should restore the value when the pointer leaves", async ({ page, ui }) => {
    await ui.movePointerTo(item(5), 10)
    await I.seeItemIsHighlighted(5)

    await page.hover("main")
    await I.dontSeeItemIsHighlighted(5)
    await I.seeItemIsHalfFilled(3)
  })

  test("should pick a half star from its leading edge", async () => {
    await I.clickItemHalf(4)
    await I.seeValue("3.5")
    await I.seeItemIsHalfFilled(4)
  })

  test("should change the value with the keyboard while the pointer is over the stars", async () => {
    await I.clickItem(4)
    await I.seeValue("4")
    await I.seeItemIsFocused(4)

    await I.pressKey("ArrowRight")
    await I.seeValue("4.5")
    await I.seeItemIsFocused(5)
  })

  test("clicking label should focus 3rd item", async () => {
    await I.clickLabel()
    await I.seeItemIsFocused(3)
  })
})
