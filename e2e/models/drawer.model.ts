import { expect, type Page } from "@playwright/test"
import { a11y, mouseSwipe, part, touchPointerSwipe, touchSwipe } from "../_utils"
import { Model } from "./model"

const content = part("content")
const trigger = part("trigger")
const grabber = part("grabber")
const backdrop = part("backdrop")

export class DrawerModel extends Model {
  constructor(public page: Page) {
    super(page)
  }

  checkAccessibility() {
    return a11y(this.page, "[data-part=content]", ["scrollable-region-focusable"])
  }

  goto(url = "/drawer/basic") {
    return this.page.goto(url)
  }

  private get trigger() {
    return this.page.locator(trigger)
  }

  private get content() {
    return this.page.locator(content)
  }

  private get backdrop() {
    return this.page.locator(backdrop)
  }

  private get grabber() {
    return this.page.locator(grabber)
  }

  private get swipeAreaEl() {
    return this.page.locator(part("swipe-area"))
  }

  private get noDragArea() {
    return this.page.locator("[data-no-drag]")
  }

  private get scrollable() {
    return this.page.locator("[data-testid=scrollable]")
  }

  clickTrigger(opts: { delay?: number } = {}) {
    return this.trigger.click(opts)
  }

  clickBackdrop() {
    return this.backdrop.click()
  }

  mouseDragGrabber(direction: "up" | "down", distance: number = 100, duration = 500, release = true) {
    return mouseSwipe(this.page, this.grabber, direction, distance, duration, release)
  }

  /** Drags down from the grabber, with the first move landing on the scrollable list */
  async mouseDragGrabberOverList(distance: number) {
    const grabber = await this.grabber.boundingBox()
    const list = await this.scrollable.boundingBox()
    if (!grabber || !list) throw new Error("Could not determine the grabber or list bounding box.")

    const x = grabber.x + grabber.width / 2
    const y = grabber.y + grabber.height / 2

    await this.page.mouse.move(x, y)
    await this.page.mouse.down()
    await this.page.mouse.move(x, list.y + 20, { steps: 2 })
    await this.page.mouse.move(x, y + distance, { steps: 10 })
    await this.page.mouse.up()
  }

  touchDragGrabber(direction: "up" | "down", distance: number = 100, duration = 500) {
    return touchSwipe(this.page, this.grabber, direction, distance, duration)
  }

  touchPointerDragGrabber(direction: "up" | "down", distance: number = 100, duration = 500) {
    return touchPointerSwipe(this.page, this.grabber, direction, distance, duration)
  }

  dragContent(direction: "up" | "down", distance: number = 100, duration = 500, release = true) {
    return mouseSwipe(this.page, this.content, direction, distance, duration, release)
  }

  async selectTitleText() {
    await this.content.evaluate((el) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          return node.textContent?.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP
        },
      })
      const textNode = walker.nextNode()
      if (!textNode) throw new Error("Selectable text node not found in drawer content")

      const selection = window.getSelection()
      if (!selection) throw new Error("Window selection unavailable")

      const range = document.createRange()
      range.selectNodeContents(textNode)
      selection.removeAllRanges()
      selection.addRange(range)
    })
  }

  getSelectedText() {
    return this.page.evaluate(() => window.getSelection()?.toString() ?? "")
  }

  hasSelectionInContent() {
    return this.content.evaluate((el) => {
      const selection = window.getSelection()
      if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return false
      const range = selection.getRangeAt(0)
      return el.contains(range.commonAncestorContainer)
    })
  }

  setNoDragAxis(axis: "x" | "y") {
    return this.noDragArea.evaluate((el, value) => el.setAttribute("data-no-drag", value), axis)
  }

  dragNoDragArea(direction: "up" | "down", distance: number = 100, duration = 500, release = true) {
    return mouseSwipe(this.page, this.noDragArea, direction, distance, duration, release)
  }

  swipeArea(direction: "up" | "down", distance: number = 100, duration = 500, release = true) {
    if (!release) {
      return mouseSwipe(this.page, this.swipeAreaEl, direction, distance, duration, release)
    }
    return touchSwipe(this.page, this.swipeAreaEl, direction, distance, duration)
  }

  seeContent() {
    return expect(this.content).toBeVisible()
  }

  dontSeeContent() {
    return expect(this.content).not.toBeVisible()
  }

  seeBackdrop() {
    return expect(this.backdrop).toBeVisible()
  }

  dontSeeBackdrop() {
    return expect(this.backdrop).not.toBeVisible()
  }

  seeTriggerIsFocused() {
    return expect(this.trigger).toBeFocused()
  }

  seeContentIsFocused() {
    return expect(this.content).toBeFocused()
  }

  async getContentVisibleHeight() {
    const isVisible = await this.content.isVisible()
    if (!isVisible) return 0

    const initialHeight = await this.content.evaluate((el) => el.clientHeight)

    const translateY = await this.content.evaluate((el) => getComputedStyle(el).getPropertyValue("--drawer-translate"))

    const parsedTranslateY = parseFloat(translateY)
    return initialHeight - (isNaN(parsedTranslateY) ? 0 : parsedTranslateY)
  }

  async getContentFullHeight() {
    const isVisible = await this.content.isVisible()
    if (!isVisible) return 0

    return this.content.evaluate((el) => el.clientHeight)
  }

  scrollContent(distance: number) {
    return this.scrollable.evaluate((el, dist) => {
      el.scrollTop += dist
    }, distance)
  }

  async isScrollableAtTop() {
    const scrollTop = await this.scrollable.evaluate((el) => el.scrollTop)
    return scrollTop === 0
  }

  override clickOutside() {
    return this.page.locator("body").click({ force: true, position: { x: 5, y: 5 } })
  }

  async waitForOpenState() {
    // Wait for element to be visible and animations to complete
    await expect(this.content).toBeVisible()
    await this.content.evaluate((el) => Promise.allSettled(el.getAnimations().map((animation) => animation.finished)))
  }

  seeOpenState() {
    return expect(this.content).toHaveAttribute("data-state", "open")
  }

  seeSwipeDirection(direction: "up" | "down" | "left" | "right") {
    return expect(this.content).toHaveAttribute("data-swipe-direction", direction)
  }

  waitForClosedState() {
    return expect(this.content).toHaveAttribute("data-state", "closed")
  }

  async waitForSnapComplete() {
    // Wait for snap animation/transition to complete after drag
    await this.content.evaluate((el) =>
      Promise.allSettled([...el.getAnimations()].map((animation) => animation.finished)),
    )
  }

  async waitForVisibleHeightNear(targetHeight: number, tolerance = 4, timeout = 2000) {
    await expect
      .poll(async () => Math.abs((await this.getContentVisibleHeight()) - targetHeight), { timeout })
      .toBeLessThanOrEqual(tolerance)
  }
}

type StackedDrawer = "Account" | "Security" | "Advanced"

export class NestedDrawerModel extends Model {
  constructor(public page: Page) {
    super(page)
  }

  goto() {
    return this.page.goto("/drawer/nested")
  }

  // Drawers behind the front one are hidden from assistive tech
  private drawer(name: StackedDrawer) {
    return this.page.getByRole("dialog", { name, includeHidden: true })
  }

  private async waitForAnimations(name: StackedDrawer) {
    await this.drawer(name).evaluate((el) =>
      Promise.allSettled(el.getAnimations({ subtree: true }).map((animation) => animation.finished)),
    )
  }

  private async clickToOpen(button: string, name: StackedDrawer) {
    await this.page.getByRole("button", { name: button }).click()
    await expect(this.drawer(name)).toBeVisible()
    await this.waitForAnimations(name)
  }

  openAccount() {
    return this.clickToOpen("Open drawer stack", "Account")
  }

  openSecurity() {
    return this.clickToOpen("Security settings", "Security")
  }

  async openAdvanced() {
    await this.clickToOpen("Advanced options", "Advanced")
    await this.waitForAnimations("Security")
  }

  async openStack() {
    await this.openAccount()
    await this.openSecurity()
    await this.openAdvanced()
  }

  close(name: StackedDrawer) {
    return this.drawer(name)
      .getByRole("button", { name: name === "Advanced" ? "Done" : "Close" })
      .click()
  }

  drag(name: StackedDrawer, distance: number, release = true) {
    return mouseSwipe(this.page, this.drawer(name).locator(grabber), "down", distance, 300, release)
  }

  flick(name: StackedDrawer) {
    return mouseSwipe(this.page, this.drawer(name).locator(grabber), "down", 240, 60)
  }

  release() {
    return this.page.mouse.up()
  }

  growNotes(height: number) {
    return this.drawer("Advanced")
      .getByLabel("Notes")
      .evaluate((el, value) => {
        el.style.height = `${value}px`
      }, height)
  }

  /** Makes uncovered drawers a fixed height, whatever height they had before */
  setUncoveredHeight(height: number) {
    return this.page.addStyleTag({
      content: `${content}:not([data-nested-drawer-open]) > * { height: ${height}px !important; }`,
    })
  }

  getHeight(name: StackedDrawer) {
    return this.drawer(name).evaluate((el: HTMLElement) => el.offsetHeight)
  }

  getTop(name: StackedDrawer) {
    return this.drawer(name).evaluate((el) => el.firstElementChild!.getBoundingClientRect().top)
  }

  /** How much of the drawer's content is cut off and needs scrolling */
  getHiddenHeight(name: StackedDrawer) {
    return this.drawer(name).evaluate((el) => el.firstElementChild!.scrollHeight - el.firstElementChild!.clientHeight)
  }

  /** Records the height on each frame. Call the returned function to stop and get the heights. */
  async recordHeights(name: StackedDrawer) {
    const recording = await this.drawer(name).evaluateHandle((el: HTMLElement) => {
      const state = { heights: [] as number[], frame: 0 }
      const record = () => {
        state.heights.push(el.offsetHeight)
        state.frame = requestAnimationFrame(record)
      }
      record()
      return state
    })
    return () =>
      recording.evaluate((state) => {
        cancelAnimationFrame(state.frame)
        return state.heights
      })
  }

  getFrontmostHeight(name: StackedDrawer) {
    return this.drawer(name).evaluate((el) => el.style.getPropertyValue("--drawer-frontmost-height"))
  }

  /** Records each new `--drawer-frontmost-height`. Call the returned function to get them. */
  async recordFrontmostHeights(name: StackedDrawer) {
    const recording = await this.drawer(name).evaluateHandle((el) => {
      const read = () => el.style.getPropertyValue("--drawer-frontmost-height")
      const state = { heights: [read()] }
      new MutationObserver(() => {
        if (state.heights[state.heights.length - 1] !== read()) state.heights.push(read())
      }).observe(el, { attributeFilter: ["style"] })
      return state
    })
    return () => recording.evaluate((state) => state.heights)
  }

  /** Counts changes to `data-nested-drawer-open`. Call the returned function to get the count. */
  async recordNestedOpenChanges(name: StackedDrawer) {
    const recording = await this.drawer(name).evaluateHandle((el: HTMLElement) => {
      const state = { changes: 0 }
      new MutationObserver((records) => {
        state.changes += records.length
      }).observe(el, { attributeFilter: ["data-nested-drawer-open"] })
      return state
    })
    return () => recording.evaluate((state) => state.changes)
  }

  seeUncovered(name: StackedDrawer) {
    return expect(this.drawer(name)).not.toHaveAttribute("data-nested-drawer-present")
  }

  seeHeight(name: StackedDrawer, height: number) {
    return expect.poll(() => this.getHeight(name)).toBe(height)
  }

  seeTop(name: StackedDrawer, top: number) {
    return expect.poll(async () => Math.abs((await this.getTop(name)) - top)).toBeLessThan(1)
  }

  dontSee(name: StackedDrawer) {
    return expect(this.drawer(name)).toBeHidden()
  }

  /** The open animation starts off screen, so replaying it makes the drawer jump away */
  async dontSeeOpenAnimation(name: StackedDrawer) {
    const running = await this.drawer(name).evaluate(async (el) => {
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      return el.getAnimations().filter((animation) => "animationName" in animation).length
    })
    expect(running).toBe(0)
  }
}
