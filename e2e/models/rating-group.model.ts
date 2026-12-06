import { expect, type Locator, type Page } from "@playwright/test"
import { a11y, part, testid } from "../_utils"
import { Model } from "./model"

export class RatingGroupModel extends Model {
  constructor(public page: Page) {
    super(page)
  }

  goto() {
    return this.page.goto("/rating-group/basic")
  }

  checkAccessibility(selector?: string): Promise<void> {
    return a11y(this.page, selector)
  }

  get control() {
    return this.page.locator(part("rating-group", "control"))
  }

  get hiddenInput() {
    return this.page.locator(testid("hidden-input"))
  }

  get label() {
    return this.page.locator(part("rating-group", "label"))
  }

  get checkedItems() {
    return this.page.locator(`${part("rating-group", "item")}[aria-checked="true"]`)
  }

  getRating(value: number): Locator {
    return this.page.locator(part("rating-group", "item")).nth(value - 1)
  }

  async hoverOut() {
    await this.page.hover("main")
  }

  async clickRating(value: number) {
    await this.getRating(value).click()
  }

  async clickLabel() {
    await this.label.click()
  }

  async focusRating(value: number) {
    await this.getRating(value).focus()
  }

  async hoverRating(value: number) {
    const el = this.getRating(value)
    await el.hover()
    await el.dispatchEvent("pointermove", { button: 0 })
  }

  /** One pointer move onto the item, on its right half so it counts as the full star */
  async movePointerOnto(value: number) {
    const item = this.getRating(value)
    const box = await item.boundingBox()
    if (!box) throw new Error(`rating ${value} is not visible`)
    await item.dispatchEvent("pointermove", {
      pointerType: "mouse",
      clientX: box.x + box.width * 0.75,
      clientY: box.y + box.height / 2,
    })
  }

  /** Clicks the leading edge of the item, which picks the half star */
  async clickHalfRating(value: number) {
    const box = await this.getRating(value).boundingBox()
    if (!box) throw new Error(`rating ${value} is not visible`)
    await this.page.mouse.click(box.x + 2, box.y + box.height / 2)
  }

  async clickReset() {
    await this.page.getByRole("button", { name: "Reset" }).click()
  }

  async touchMove(value: number) {
    await this.getRating(value).dispatchEvent("pointermove", { pointerType: "touch" })
  }

  async seeRatingIsHighlighted(value: number) {
    await expect(this.getRating(value)).toHaveAttribute("data-highlighted", "")
  }

  async seeRatingIsNotHighlighted(value: number) {
    await this.dontSeeDataAttr(this.getRating(value), "highlighted")
  }

  async seeRatingIsHalf(value: number) {
    await expect(this.getRating(value)).toHaveAttribute("style", /--rating-group-item-fill: 50%/)
  }

  async seeRatingIsNotFocusable(value: number) {
    await expect(this.getRating(value)).not.toHaveAttribute("tabindex")
  }

  async seeRatingIsDisabled(value: number) {
    await expect(this.getRating(value)).toHaveAttribute("data-disabled", "")
  }

  async seeRatingIsChecked(value: number) {
    await expect(this.checkedItems).toHaveCount(1)
    await expect(this.getRating(value)).toHaveAttribute("aria-checked", "true")
  }

  async previewRating(value: number) {
    await this.movePointerTo(`${part("rating-group", "item")} >> nth=${value - 1}`, 10)
  }

  async seeCheckedRatingLabel(label: string) {
    await expect(this.checkedItems).toHaveAttribute("aria-label", label)
  }

  async seeNoRatingIsChecked() {
    await expect(this.checkedItems).toHaveCount(0)
  }

  async seeRatingIsFocusable(value: number) {
    await expect(this.getRating(value)).toHaveAttribute("tabindex", "0")
  }

  async seeControlIsDisabled() {
    await expect(this.control).toHaveAttribute("data-disabled", "")
  }

  async seeRatingIsFocused(value: number) {
    await expect(this.getRating(value)).toBeFocused()
  }

  async seeResetIsFocused() {
    await expect(this.page.getByRole("button", { name: "Reset" })).toBeFocused()
  }

  async seeInputHasValue(value: string) {
    await expect(this.hiddenInput).toHaveValue(value)
  }

  async seeAllRatingsAreDisabled() {
    const items = this.page.locator(part("rating-group", "item"))
    const isAllItemsDisabled = await items.evaluateAll((items) => items.every((item) => item.dataset.disabled === ""))
    expect(isAllItemsDisabled).toBeTruthy()
  }

  async seeAllRatingsAreReadonly() {
    const items = this.page.locator(part("rating-group", "item"))
    const isAllItemsReadonly = await items.evaluateAll((items) => items.every((item) => item.dataset.readonly === ""))
    expect(isAllItemsReadonly).toBeTruthy()
  }
}
