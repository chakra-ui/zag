import { RatingGroupModel } from "@zag-js/testing/playwright"
import { test, expect, type Page } from "../_test"
import { part } from "../_utils"

const item = (value: number) => `${part("rating-group", "item")}[aria-posinset="${value}"]`
const resetButton = (page: Page) => page.getByRole("button", { name: "Reset" })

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
    await I.dontSeeItemIsFocusable(1)
    await I.dontSeeItemIsFocusable(3)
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
    await I.seeItemIsFocusable(1)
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
