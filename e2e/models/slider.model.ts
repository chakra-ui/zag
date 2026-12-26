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

  async seeThumbIsInvalid(index?: number) {
    await expect(this.getThumb(index)).toHaveAttribute("data-invalid", "")
    await expect(this.getThumb(index)).toHaveAttribute("aria-invalid", "true")
  }

  async dontSeeThumbIsInvalid(index?: number) {
    await expect(this.getThumb(index)).not.toHaveAttribute("data-invalid")
    await expect(this.getThumb(index)).not.toHaveAttribute("aria-invalid")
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

  async mousemoveTo(percent: { x?: number; y?: number }) {
    const point = await this.getTrackPoint(percent)
    await this.page.mouse.move(point.x, point.y)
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
