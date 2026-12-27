import { expect, type Page } from "@playwright/test"
import { mouseSwipe } from "../_utils"

const content = "[data-drawer-content]"
const grabber = "[data-drawer-grabber]"
const closeTrigger = "[data-drawer-close-trigger]"

type StackedDrawer = "Account" | "Security" | "Advanced"

/** Drives the stack of three drawers on `/drawer/nested` */
export class NestedDrawerModel {
  constructor(readonly page: Page) {}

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
    return this.drawer(name).locator(closeTrigger).click()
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
