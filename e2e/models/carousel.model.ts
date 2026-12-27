import { expect, type Page } from "@playwright/test"
import { a11y, mouseSwipe, part, type SwipeDirection } from "../_utils"
import { Model } from "./model"

export class CarouselModel extends Model {
  constructor(public page: Page) {
    super(page)
  }

  goto(url = "/carousel/basic") {
    return this.page.goto(url)
  }

  checkAccessibility(selector?: string): Promise<void> {
    return a11y(this.page, selector)
  }

  getItem(index: number) {
    return this.page.locator(part("item")).nth(index)
  }

  getIndicator(index: number) {
    return this.page.locator(part("indicator")).nth(index)
  }

  get prevTrigger() {
    return this.page.locator(part("prev-trigger"))
  }

  get nextTrigger() {
    return this.page.locator(part("next-trigger"))
  }

  get autoplayTrigger() {
    return this.page.locator(part("autoplay-trigger"))
  }

  get carousel() {
    return this.page.locator(part("item-group"))
  }

  /** Adds a text field, labelled "Note", to a slide */
  async addField(index: number) {
    await this.getItem(index).evaluate((el) => {
      const input = document.createElement("input")
      input.setAttribute("aria-label", "Note")
      el.append(input)
    })
  }

  async clickPrevTrigger() {
    await this.prevTrigger.click()
  }

  async clickNextTrigger() {
    await this.nextTrigger.click()
  }

  async clickAutoplayTrigger() {
    await this.autoplayTrigger.click()
  }

  async clickIndicator(index: number) {
    await this.getIndicator(index).click()
  }

  async focusIndicator(index: number) {
    await this.getIndicator(index).focus()
  }

  async swipeCarousel(direction: SwipeDirection, distance: number = 100, duration: number = 500, release = true) {
    await mouseSwipe(this.page, this.carousel, direction, distance, duration, release)
  }

  async holdDrag(ms: number) {
    await this.page.waitForTimeout(ms)
  }

  async releaseDrag() {
    await this.page.mouse.up()
  }

  async wheelCarousel(deltaX: number, deltaY = 0) {
    const box = await this.carousel.boundingBox()
    if (!box) throw new Error("Could not determine carousel bounding box.")
    await this.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await this.page.mouse.wheel(deltaX, deltaY)
  }

  /** Waits until the slides stop moving. A `scrollend` can belong to an earlier scroll */
  async waitForScrollSettle() {
    const getPosition = () => this.carousel.evaluate((el) => `${el.scrollLeft},${el.scrollTop}`)
    let last = await getPosition()
    let still = 0

    await expect(async () => {
      const position = await getPosition()
      still = position === last ? still + 1 : 0
      last = position
      expect(still).toBeGreaterThanOrEqual(5)
    }).toPass({ intervals: [50], timeout: 5000 })
  }

  async clickScrollToButton(index: number) {
    await this.page.getByRole("button", { name: `Scroll to ${index}` }).click()
  }

  async seeAutoplayIsOn() {
    await expect(this.autoplayTrigger).toHaveText("Stop")
  }

  async seeAutoplayIsOff() {
    await expect(this.autoplayTrigger).toHaveText("Play")
  }

  async seeNumOfItems(count: number) {
    await expect(this.carousel).toBeVisible()
    const items = this.page.locator(part("item"))
    await expect(items).toHaveCount(count)
  }

  async seeItemInView(index: number) {
    await expect(this.getItem(index)).toHaveAttribute("data-inview", "")
  }

  async seePrevTriggerIsDisabled() {
    await expect(this.prevTrigger).toBeDisabled()
  }

  async seePrevTriggerIsEnabled() {
    await expect(this.prevTrigger).toBeEnabled()
  }

  async seeNextTriggerIsDisabled() {
    await expect(this.nextTrigger).toBeDisabled()
  }

  async seeNextTriggerIsEnabled() {
    await expect(this.nextTrigger).toBeEnabled()
  }

  async dontSeeItemInView(index: number) {
    await expect(this.getItem(index)).not.toHaveAttribute("data-inview", "")
  }

  async seeIndicatorIsActive(index: number) {
    await expect(this.getIndicator(index)).toHaveAttribute("data-current", "")
  }

  async seeIndicatorIsInactive(index: number) {
    await expect(this.getIndicator(index)).not.toHaveAttribute("data-current", "")
  }
}
