import { test } from "./_test"
import { controls } from "./_utils"
import { RatingGroupModel } from "./models/rating-group.model"

let I: RatingGroupModel

test.describe("rating / pointer", () => {
  test.beforeEach(async ({ page }) => {
    I = new RatingGroupModel(page)
    await I.goto()
  })

  test("should be accessible", async () => {
    await I.checkAccessibility()
  })

  test("should set value when item is clicked", async () => {
    await I.clickRating(4)
    await I.seeInputHasValue("4")
  })

  test("should only mark the selected rating as checked", async () => {
    await I.seeRatingIsChecked(3)
    await I.seeCheckedRatingLabel("2.5 stars")

    await I.previewRating(5)
    await I.seeRatingIsHighlighted(5)
    await I.seeRatingIsChecked(3)
  })

  test("should preview the item the pointer first lands on", async () => {
    await I.movePointerOnto(4)
    await I.seeRatingIsHighlighted(4)
  })

  test("should not preview on a touch move", async () => {
    await I.touchMove(5)
    await I.seeRatingIsNotHighlighted(5)
  })

  test("should not preview on a touch move while focused", async () => {
    await I.focusRating(3)
    await I.touchMove(5)
    await I.seeRatingIsNotHighlighted(5)
  })

  test("should restore the value when the pointer leaves", async () => {
    await I.previewRating(5)
    await I.seeRatingIsHighlighted(5)

    await I.hoverOut()
    await I.seeRatingIsNotHighlighted(5)
    await I.seeRatingIsHalf(3)
  })

  test("should pick a half star from its leading edge", async () => {
    await I.clickHalfRating(4)
    await I.seeInputHasValue("3.5")
    await I.seeRatingIsHalf(4)
  })

  test("should change the value with the keyboard while the pointer is over the stars", async () => {
    await I.clickRating(4)
    await I.seeInputHasValue("4")
    await I.seeRatingIsFocused(4)

    await I.pressKey("ArrowRight")
    await I.seeInputHasValue("4.5")
    await I.seeRatingIsFocused(5)
  })

  test("clicking label should focus 3rd item", async () => {
    await I.clickLabel()
    await I.seeRatingIsFocused(3)
  })
})

test.describe("rating / properties", () => {
  test.beforeEach(async ({ page }) => {
    I = new RatingGroupModel(page)
    await I.goto()
  })

  test("should not be selectable when disabled", async () => {
    await controls(I.page).bool("disabled")
    await I.seeControlIsDisabled()
    await I.seeAllRatingsAreDisabled()
  })

  test("should not be selectable when is readonly", async () => {
    await controls(I.page).bool("readOnly")
    await I.seeAllRatingsAreReadonly()

    await I.clickRating(5)
    await I.seeInputHasValue("2.5")
  })

  test("should take every item out of the tab order when disabled", async () => {
    await controls(I.page).bool("disabled")
    await I.seeRatingIsNotFocusable(1)
    await I.seeRatingIsNotFocusable(3)
  })

  test("should round the value when half items are turned off", async () => {
    await controls(I.page).num("step", "1")
    await I.seeInputHasValue("3")
  })

  test("should restore the default value on form reset", async () => {
    await I.clickRating(5)
    await I.seeInputHasValue("5")

    await I.clickReset()
    await I.seeInputHasValue("2.5")
  })
})

test.describe("rating / keyboard", () => {
  test.beforeEach(async ({ page }) => {
    I = new RatingGroupModel(page)
    await I.goto()
  })

  test("should select value on arrow left/right", async () => {
    await I.focusRating(3)

    await I.pressKey("ArrowRight")
    await I.pressKey("ArrowRight")
    await I.seeRatingIsFocused(4)

    await I.pressKey("ArrowLeft")
    await I.pressKey("ArrowLeft")
    await I.seeRatingIsFocused(3)
  })

  test("should have a single tab stop on the checked item", async () => {
    await I.clickLabel()
    await I.seeRatingIsFocused(3)

    await I.pressKey("Tab")
    await I.seeResetIsFocused()
  })

  test("should stop at the last item", async () => {
    await I.focusRating(3)
    await I.pressKey("End")
    await I.pressKey("ArrowRight")
    await I.seeInputHasValue("5")
  })

  test("should flip arrow keys in right-to-left layouts", async () => {
    await controls(I.page).select("dir", "rtl")
    await I.focusRating(3)

    await I.pressKey("ArrowLeft")
    await I.seeInputHasValue("3")

    await I.pressKey("ArrowRight")
    await I.seeInputHasValue("2.5")
  })

  test("should select value on arrow home/end", async () => {
    await I.focusRating(3)

    await I.pressKey("Home")
    await I.seeRatingIsFocused(1)
    await I.seeRatingIsHighlighted(1)

    await I.pressKey("End")
    await I.seeRatingIsFocused(5)
    await I.seeRatingIsHighlighted(5)
  })

  test("should remain focusable when value is 0", async () => {
    await I.focusRating(3)

    // decrease value to 0
    await I.pressKey("ArrowLeft", 5)
    await I.seeInputHasValue("0")

    // blur and verify first item is still focusable
    await I.pressKey("Tab")
    await I.seeRatingIsFocusable(1)
  })

  test("should not mark any item as checked when value is 0", async () => {
    await I.seeRatingIsChecked(3)

    await I.focusRating(3)

    // decrease value to 0
    await I.pressKey("ArrowLeft", 5)
    await I.seeInputHasValue("0")
    await I.seeNoRatingIsChecked()
  })
})
