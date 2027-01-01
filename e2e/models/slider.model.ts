import { expect, type Page } from "@playwright/test"
import { a11y, rect } from "../_utils"
import { Model } from "./model"

export class SliderModel extends Model {
  constructor(public page: Page) {
    super(page)
  }

  checkAccessibility() {
    return a11y(this.page)
  }

  goto(url = "/slider/basic") {
    return this.page.goto(url)
  }

  getThumb(index = 0) {
    return this.page.locator(`[data-scope='slider'][data-part='thumb'][data-index='${index}']`)
  }

  get control() {
    return this.page.locator("[data-scope='slider'][data-part='control']")
  }

  get track() {
    return this.page.locator("[data-scope='slider'][data-part='track']")
  }

  get output() {
    return this.page.locator("[data-scope='slider'][data-part='value-text']")
  }

  get root() {
    return this.page.locator("[data-scope='slider'][data-part='root']")
  }

  get label() {
    return this.page.locator("[data-scope='slider'][data-part='label']")
  }

  get range() {
    return this.page.locator("[data-scope='slider'][data-part='range']")
  }

  focusThumb(index?: number) {
    return this.getThumb(index).focus()
  }

  async seeFocusState() {
    await expect(this.root).toHaveAttribute("data-focus", "")
  }

  async dontSeeFocusState() {
    await expect(this.root).not.toHaveAttribute("data-focus")
  }

  async seeThumbIsInvalid(index?: number) {
    await expect(this.getThumb(index)).toHaveAttribute("data-invalid", "")
    await expect(this.getThumb(index)).toHaveAttribute("aria-invalid", "true")
  }

  async dontSeeThumbIsInvalid(index?: number) {
    await expect(this.getThumb(index)).not.toHaveAttribute("data-invalid")
    await expect(this.getThumb(index)).not.toHaveAttribute("aria-invalid")
  }

  async seeThumbIsDisabled(index?: number) {
    await expect(this.getThumb(index)).toHaveAttribute("aria-disabled", "true")
    await expect(this.getThumb(index)).not.toHaveAttribute("tabindex")
  }

  seeThumbValue({ index = 0, value }: { index?: number; value: number }) {
    return expect(this.getThumb(index)).toHaveAttribute("aria-valuenow", String(value))
  }

  async seeThumbLimits({ index = 0, min, max }: { index?: number; min: number; max: number }) {
    await expect(this.getThumb(index)).toHaveAttribute("aria-valuemin", String(min))
    await expect(this.getThumb(index)).toHaveAttribute("aria-valuemax", String(max))
  }

  seeThumbIsDragging(index?: number) {
    return expect(this.getThumb(index)).toHaveAttribute("data-dragging", "")
  }

  dontSeeThumbIsDragging(index?: number) {
    return expect(this.getThumb(index)).not.toHaveAttribute("data-dragging")
  }

  clickLabel() {
    return this.label.click()
  }

  seeValueText(value: string) {
    return expect(this.output).toHaveText(value)
  }

  /**
   * Calculate a point on the track for a given value percentage.
   * Accounts for thumb inset in "contain" alignment mode.
   */
  private async getTrackPoint(percent: { x?: number; y?: number }) {
    const orientation = await this.track.getAttribute("data-orientation")
    const vertical = orientation === "vertical"

    const controlBbox = await rect(this.control)
    const thumbBbox = await rect(this.getThumb(0))

    // Get thumb size for inset calculation (contain mode)
    const thumbSize = vertical ? thumbBbox.height : thumbBbox.width
    const thumbInset = thumbSize / 2

    // Calculate effective range (accounting for thumb inset in contain mode)
    const effectiveStart = vertical ? controlBbox.y + thumbInset : controlBbox.x + thumbInset
    const effectiveSize = vertical ? controlBbox.height - thumbSize : controlBbox.width - thumbSize

    let x: number, y: number

    if (percent.x != null && !vertical) {
      // Map value percentage to actual position accounting for thumb inset
      x = effectiveStart + effectiveSize * percent.x
    } else {
      x = controlBbox.midX
    }

    if (percent.y != null && vertical) {
      // For vertical, y=0 is at the bottom (max value)
      y = effectiveStart + effectiveSize * (1 - percent.y)
    } else {
      y = controlBbox.midY
    }

    return { x, y }
  }

  async mousedownAt(percent: { x?: number; y?: number }) {
    const point = await this.getTrackPoint(percent)
    await this.page.mouse.move(point.x, point.y)
    await this.page.mouse.down()
  }

  async rightClickAt(percent: { x?: number; y?: number }) {
    const point = await this.getTrackPoint(percent)
    await this.page.mouse.click(point.x, point.y, { button: "right" })
  }

  /** `below` moves the pointer that many pixels under the track */
  async mousemoveTo({ below = 0, ...percent }: { x?: number; y?: number; below?: number }) {
    const point = await this.getTrackPoint(percent)
    await this.page.mouse.move(point.x, point.y + below)
  }

  /** Presses the thumb `offset` pixels to the right of its center */
  async grabThumb({ index = 0, offset = 0 }: { index?: number; offset?: number }) {
    const bbox = await rect(this.getThumb(index))
    await this.page.mouse.move(bbox.midX + offset, bbox.midY)
    await this.page.mouse.down()
  }

  seeThumbIsFocused(index = 0) {
    return expect(this.getThumb(index)).toBeFocused()
  }

  async seeIsReadOnly() {
    await expect(this.root).toHaveAttribute("data-readonly", "")
    await expect(this.label).toHaveAttribute("data-readonly", "")
    await expect(this.control).toHaveAttribute("data-readonly", "")
    await expect(this.track).toHaveAttribute("data-readonly", "")
    await expect(this.range).toHaveAttribute("data-readonly", "")
    await expect(this.output).toHaveAttribute("data-readonly", "")
    await expect(this.getThumb(0)).toHaveAttribute("data-readonly", "")
    await expect(this.getThumb(0)).toHaveAttribute("aria-readonly", "true")
  }

  async dontSeeIsReadOnly() {
    await expect(this.root).not.toHaveAttribute("data-readonly")
    await expect(this.control).not.toHaveAttribute("data-readonly")
    await expect(this.getThumb(0)).not.toHaveAttribute("aria-readonly")
  }
}
